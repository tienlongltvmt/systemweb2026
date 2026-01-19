# -*- coding: utf-8 -*-
import threading

import base64

import json
import logging
import re
from datetime import datetime, timedelta, date
from io import BytesIO

import xlsxwriter
from bs4 import BeautifulSoup

from odoo import fields, models, api, _, SUPERUSER_ID
from odoo.exceptions import ValidationError
from odoo.tools.misc import get_lang
from odoo.tools.mimetypes import guess_mimetype
import time
from odoo import tools

_logger = logging.getLogger(__name__)

FILE_EXTENSIONS = {
    'image/png': 'png',
    'image/jpeg': 'jpg',
    'image/x-icon': 'icon',
    # 'image/svg': 'svg',
    # 'image/svg+xml': 'svg',
    'image/gif': 'gif',
    'image/webp': 'webp'
}

# tin tức nội bộ
def _create_insider_news_list_file(records, sheet, title1, title2, text1, text2):
    sheet.set_column(1, 1, 15)
    sheet.set_column(2, 2, 25)
    sheet.set_column(3, 3, 15)
    sheet.set_column(4, 4, 20)
    sheet.set_column(5, 5, 20)
    sheet.set_column(6, 6, 15)
    sheet.set_column(7, 7, 25)
    sheet.set_column(8, 8, 15)
    sheet.set_column(9, 9, 15)
    sheet.set_column(10, 10, 10)
    sheet.set_column(11, 11, 15)
    sheet.set_column(12, 12, 15)

    sheet.set_row(1, 30)
    sheet.set_row(4, 25)

    sheet.merge_range(1, 1, 1, 12, 'DANH SÁCH BÀI ĐĂNG', title1)

    sheet.write(4, 1, 'Mã bài đăng', title2)
    sheet.write(4, 2, 'Tiêu đề', title2)
    sheet.write(4, 3, 'Nhóm tin', title2)
    sheet.write(4, 4, 'Ngày tạo', title2)
    sheet.write(4, 5, 'Người tạo', title2)
    sheet.write(4, 6, 'Ngày đăng', title2)
    sheet.write(4, 7, 'Trạng thái', title2)
    sheet.write(4, 8, 'Tình trạng', title2)
    sheet.write(4, 9, 'Người duyệt', title2)
    sheet.write(4, 10, 'Lượt xem', title2)
    sheet.write(4, 11, 'Lượt yêu thích', title2)
    sheet.write(4, 12, 'Lượt bình luận', title2)

    row = 5
    col = 1

    for rec in records:
        sheet.write(row, col, rec['code'], text1)  # Mã bài đăng
        col += 1
        sheet.write(row, col, rec['name'], text1)  # Tiêu đề
        col += 1
        sheet.write(row, col, rec['kind_of_news']['name'], text1)  # Nhóm tin
        col += 1
        sheet.write(row, col, rec['create_date'], text1)  # Ngày tạo
        col += 1
        sheet.write(row, col, rec['author']['email'], text1)  # Người tạo
        col += 1
        sheet.write(row, col, rec['date_submit'], text1)  # Ngày đăng
        col += 1
        sheet.write(row, col, rec['state'], text1)  # Trạng thái
        col += 1
        sheet.write(row, col, rec['status'], text1)  # Tình trạng
        col += 1
        sheet.write(row, col, rec['author_approve']['email'], text1)  # Người duyệt
        col += 1
        sheet.write(row, col, rec['count_view'], text2)  # Lượt xem
        col += 1
        sheet.write(row, col, rec['count_liked'], text2)  # Lượt yêu thích
        col += 1
        sheet.write(row, col, rec['count_comment'], text2)  # Lượt bình luận

        col = 1
        row += 1


def _get_excel_word_style(workbook):
    style_title1 = workbook.add_format({
        'valign': 'vcenter',
        'align': 'center',
        'border': 1,
        'font_name': 'Calibri',
        'font_size': 24,
        'text_wrap': True,
        'bold': True,
    })
    style_title2 = workbook.add_format({
        'valign': 'top',
        'align': 'center',
        'border': 1,
        'font_name': 'Cambria',
        'font_size': 11,
        'text_wrap': True,
        'bold': True,
        'bg_color': '#FFDE59'
    })
    style_text1 = workbook.add_format({
        'valign': 'vcenter',
        'align': 'left',
        'border': 1,
        'font_name': 'Calibri',
        'font_size': 11,
        'text_wrap': True,
        'bold': False
    })
    style_text2 = workbook.add_format({
        'valign': 'vcenter',
        'align': 'right',
        'border': 1,
        'font_name': 'Calibri',
        'font_size': 11,
        'text_wrap': True,
        'bold': False
    })
    return style_title1, style_title2, style_text1, style_text2


def _create_excel_file(data_exports):
    file = BytesIO()
    workbook = xlsxwriter.Workbook(file)
    sheet = workbook.add_worksheet()

    style_title1, style_title2, style_text1, style_text2 = _get_excel_word_style(workbook)
    _create_insider_news_list_file(data_exports, sheet, style_title1, style_title2, style_text1, style_text2)

    workbook.close()
    file.seek(0)
    return file


def view_counter(func):
    """

    @param func:
    @return:
    """
    counters = {}
    news_model = None

    def wrapper(self, *args, **kwargs):
        """

        @param self:
        @param args:
        @param kwargs:
        @return:
        """
        nonlocal news_model
        if news_model is None:
            news_model = self.env['insider.news']
        if self.id not in counters:
            curr_count = func(self, *args, **kwargs)
            counters[self.id] = curr_count
        count = counters[self.id] + 1
        counters[self.id] = count

        return count

    def commit_counters():
        nonlocal news_model
        current_counters = counters.copy()
        while True:
            if news_model is not None:
                with api.Environment.manage():
                    with news_model.env.registry.cursor() as cr:
                        env = api.Environment(cr, SUPERUSER_ID, {})
                        for new_id in current_counters:
                            if current_counters[new_id] != counters[new_id]:
                                _logger.info(f'Commit view count for insider.new({new_id})')
                                env['insider.news'].browse(new_id).write({'count_view': counters[new_id]})

            current_counters = counters.copy()
            time.sleep(60)

    t = threading.Thread(target=commit_counters, args=())
    t.start()

    return wrapper


class InsiderNews(models.Model):
    _name = 'insider.news'
    _description = 'Insider News'
    _inherit = ['mail.thread', 'mail.activity.mixin']

    name = fields.Char(required=True, tracking=True)
    code = fields.Char(tracking=True)
    kind_of_news_id = fields.Many2one('kind.of.news', required=True, tracking=True)
    content = fields.Text(required=True, tracking=True)
    text_content = fields.Text(compute='_compute_text_content', store=True)
    summary = fields.Text(string='Summary', tracking=True)
    hot_news = fields.Boolean(string='Hot News', default=False, tracking=False)
    video_news = fields.Boolean(string='Video News', default=False, tracking=False)
    video_link = fields.Char(string='Video Link', tracking=True)
    avatar = fields.Image(string='Avatar', tracking=True)
    avatar_url = fields.Char(string='Avatar URL')
    count_view = fields.Integer(string='Count view')
    count_like = fields.Integer(string='Count like')
    state = fields.Selection(
        [('draft', 'Draft'), ('wait_approve', 'Wait approve'), ('approved', 'Approved'), ('refuse', 'Refuse')],
        default='draft', string='State', tracking=True)
    status = fields.Selection([('public', 'Public'), ('undisclosed', 'Undisclosed')], default='undisclosed',
                              string='Status', tracking=True)
    date_submit = fields.Datetime(string='Date Submit')
    reason_refuse = fields.Text(string='Reason refuse')
    date = fields.Date()
    row = fields.Integer(string='STT')
    author_approve_id = fields.Many2one('res.users', string='Người phê duyệt')
    image_ids = fields.One2many('insider.news.image', 'news_id', string='Images')

    def _get_slideshow_data(self):
        self.ensure_one()
        result = []
        for image in self.image_ids:
            result.append({
                'image_id': image.id,
                'url': image.url,
            })
        return result

    def _update_slideshow_list(self, slideshow):
        """
            Cập nhật dữ liệu ảnh của bài viết.
            param slideshow:
            {
                "uploaded": [1, 2, 3] # danh sách id của các ảnh đã được upload (dựa theo API detail)
                "new": ["/9j/4AAQSkZJRg", "/9j/4AAQSkZJRg1"] # danh sách data ảnh mới upload theo lần sửa hiện tại
            }
        """
        if "uploaded" in slideshow:
            if len(slideshow["uploaded"]) == 0:
                self.image_ids.unlink()
            else:
                for image in self.image_ids:
                    if image.id not in slideshow["uploaded"]:
                        image.unlink()
        if "new" in slideshow and len(slideshow["new"]) > 0:
            slideshow_vals = []
            for slide in slideshow["new"]:
                image_url = self._upload_azure_blob(slide)
                slideshow_vals.append((0, 0, {'url': image_url}))
            self.image_ids = slideshow_vals


    def _get_published_model_action(self):
        published_model_action = super(InsiderNews, self)._get_published_model_action()
        published_model_action.extend([
            'get_selection_field_info',
            'get_kind_of_news',
            'get_news_list_data',
            'get_news_homepage_data',
            'get_insider_news_detail',
            'get_insider_news_list',
            'get_insider_news_dashboard',
            'sidebar_competition_dashboard',
            'get_sidebar_new_insider_news',
            'get_sidebar_max_liked_insider_news',
            'get_sidebar_max_view_insider_news',
            'search_insider_news',
            'get_new_insider_depend',
            'get_data_insider_news_summary',
            'create_insider_news',
            'update_insider_news',
            'delete_insider_news',
            'approved_insider_news',
            'action_approve_news_list',
            'send_insider_news',
            'refuse_insider_news',
            'set_draft_insider_news',
            'action_public_insider_news',
            'action_undisclosed_insider_news',
            'create_comment_news',
            'get_data_news_comment',
            'get_childs_comment',
            'like_insider_news',
            'unlike_insider_news',
            'get_messages_api',
            'create_comment_insider_news',
            'report_list',
            'has_approve_insider_news',
            'action_download_attachment',
            'delete_comment_new',
        ])
        return published_model_action

    def _get_model_action_permissions(self):
        published_action_permissions = super(InsiderNews, self)._get_model_action_permissions()
        published_action_permissions.update({
            'get_kind_of_news': ['sz_news_management.res_permissions_news_user'],
            'get_insider_news_detail': ['sz_news_management.res_permissions_news_user',
                                        'sz_user_roles.res_permissions_general_general'],
            'get_insider_news_list': ['sz_news_management.res_permissions_news_user'],
            'get_news_list_data': ['sz_news_management.res_permissions_news_user'],
            'get_news_homepage_data': ['sz_news_management.res_permissions_news_user'],
            'get_insider_news_dashboard': ['sz_news_management.res_permissions_news_user',
                                           'sz_user_roles.res_permissions_general_general'],
            'sidebar_competition_dashboard': ['sz_news_management.res_permissions_news_user',
                                              'sz_user_roles.res_permissions_general_general'],
            'get_sidebar_new_insider_news': ['sz_news_management.res_permissions_news_user',
                                             'sz_user_roles.res_permissions_general_general'],
            'get_sidebar_max_liked_insider_news': ['sz_news_management.res_permissions_news_user',
                                                   'sz_user_roles.res_permissions_general_general'],
            'get_sidebar_max_view_insider_news': ['sz_news_management.res_permissions_news_user',
                                                  'sz_user_roles.res_permissions_general_general'],
            'search_insider_news': ['sz_news_management.res_permissions_news_user',
                                    'sz_user_roles.res_permissions_general_general'],
            'get_new_insider_depend': ['sz_news_management.res_permissions_news_user'],
            'get_data_insider_news_summary': ['sz_news_management.res_permissions_news_user'],
            'create_insider_news': ['sz_news_management.res_permissions_news_user'],
            'update_insider_news': ['sz_news_management.res_permissions_news_user'],
            'delete_insider_news': ['sz_news_management.res_permissions_news_user'],
            'approved_insider_news': ['sz_news_management.res_permissions_news_approval'],
            'action_approve_news_list': ['sz_news_management.res_permissions_news_approval'],
            'send_insider_news': ['sz_news_management.res_permissions_news_user'],
            'refuse_insider_news': ['sz_news_management.res_permissions_news_approval'],
            'set_draft_insider_news': ['sz_news_management.res_permissions_news_user'],
            'action_public_insider_news': ['sz_news_management.res_permissions_news_publish'],
            'action_undisclosed_insider_news': ['sz_news_management.res_permissions_news_publish'],
            'create_comment_news': ['sz_news_management.res_permissions_news_user',
                                    'sz_user_roles.res_permissions_general_general'],
            'get_data_news_comment': ['sz_news_management.res_permissions_news_user',
                                      'sz_user_roles.res_permissions_general_general'],
            'get_childs_comment': ['sz_news_management.res_permissions_news_user',
                                   'sz_user_roles.res_permissions_general_general'],
            'like_insider_news': ['sz_news_management.res_permissions_news_user',
                                  'sz_user_roles.res_permissions_general_general'],
            'unlike_insider_news': ['sz_news_management.res_permissions_news_user',
                                    'sz_user_roles.res_permissions_general_general'],
            'get_messages_api': ['sz_news_management.res_permissions_news_user'],
            'create_comment_insider_news': ['sz_news_management.res_permissions_news_user',
                                            'sz_user_roles.res_permissions_general_general',
                                            ],
            'report_list': ['sz_news_management.res_permissions_news_user'],
            'has_approve_insider_news': ['sz_news_management.res_permissions_news_user',
                                         'sz_news_management.res_permissions_news_approval'],
            'action_download_attachment': ['sz_news_management.res_permissions_news_user',
                                           'sz_news_management.res_permissions_news_approval'],
            'delete_comment_new': ['sz_news_management.res_permissions_delete_comment'],

        })
        return published_action_permissions

    @api.depends('content')
    def _compute_text_content(self):
        for record in self:
            record.text_content = BeautifulSoup(record.content or '').text
            record.__cache_content()

    # yy.mm.dd.stt
    @api.model
    def create(self, vals):
        news = self.env['insider.news'].search([('date', '=', datetime.now().date()), ('row', '!=', False)],
                                               order='row DESC', limit=1)
        row = 1
        if news:
            row = news.row + 1
        if row < 10:
            code = datetime.strftime(datetime.now(), '%y.%m.%d') + '.0' + str(row)
        else:
            code = datetime.strftime(datetime.now(), '%y.%m.%d') + '.' + str(row)
        vals['code'] = code
        vals['row'] = row
        vals['date'] = datetime.now().date()
        res = super().create(vals)

        return res

    # # API lấy trạng thái
    # def get_state(self):
    #     return {
    #         'DATA': [
    #             {'key': 'draft',
    #              'name': 'Nháp'},
    #             {'key': 'wait_approve',
    #              'name': 'Chờ phê duyệt'},
    #             {'key': 'approved',
    #              'name': 'Đã phê duyệt '},
    #             {'key': 'refuse',
    #              'name': 'Từ chối'}
    #         ]
    #     }
    #
    # # API lấy tình trạng
    # def get_status(self):
    #     return {
    #         'DATA': [
    #             {'key': 'public',
    #              'name': 'Công khai'},
    #             {'key': 'undisclosed',
    #              'name': 'Bỏ công khai'}
    #         ]
    #     }

    def action_compress_image_from_cdn(self):
        news_records = self.search([])
        _logger.info('Start to compress all existing CDN images for %s news' % len(news_records.ids))
        for news in news_records:
            content = news.content or ''
            cdn_images = self._detect_cdn_image_tag(content)
            _logger.info('Detect %s CDN images' % len(cdn_images))
            update_content = False
            for curr_img_src in cdn_images:
                # curr_img_src = self._get_img_src_from_tag(img)
                new_img_url = self.env['azure.blob.file'].compress_image_from_cdn(curr_img_src)
                if new_img_url:
                    _logger.info('Compress %s to %s' % (curr_img_src, new_img_url))
                    content = content.replace(curr_img_src, new_img_url)
                    update_content = True
            if update_content:
                news.write({'content': content})
                self.env.cr.commit()
                _logger.info('Saved new image to news %s' % news.name)

        _logger.info('Compress existing CDN image is done.')

    # API lấy loại tin tức
    def get_kind_of_news(self, front_page=False, setting=False):
        data = []
        if front_page:
            kind_of_news = self.env['kind.of.news'].search([('show_on_front_page', '=', True)], order='sequence')
        else:
            kind_of_news = self.env['kind.of.news'].search([], order='sequence')
        base_url = self.env['ir.config_parameter'].sudo().get_param('web.base.url')

        for k in kind_of_news:
            if not setting and len(k.news_ids.filtered(lambda n: n.state == 'approved' and n.status == 'public')) == 0:
                continue
            else:
                data.append({
                    'id': k.id,
                    'name': k.name or '',
                    'sequence': k.sequence or 0,
                    'active': k.active or False,
                    'is_competition': k.is_competition or False,
                    'links_name': k.links_name or '',
                    'links_url': k.links_url or '',
                    'banner': k.banner_url or '',
                    'show_on_front_page': k.show_on_front_page
                })

        return {
            'DATA': data
        }

    # API lấy chi tiết tin tức
    def get_insider_news_detail(self, id, view_type='web', increase_view=True):
        record = self.env['insider.news'].search([('id', '=', id)])
        record._check_permission_insider_news_detail()

        data = record.get_data_insider_news(count_parent_comment=5)

        if record.state == 'approved' and record.status == 'public' and increase_view:
            count_view = record.get_count_view()
            data['count_view'] = count_view

        buttons = record.get_buttons_record(view_type)
        buttons = record._overwrite_buttons_insider_news_detail(buttons)

        # fields_record = record._get_fields_record(view_type)

        return {'DATA': data,
                'VIEW': {'buttons': buttons}}
                         # 'fields': fields_record}}

    def _check_permission_insider_news_detail(self) -> None:
        # nếu là đã phê duyệt và public thì tất cả nhân viên đều có và không check quyền, button
        if self.status == 'public':
            if self.state == 'draft':
                if self.env.user.id != self.create_uid.id:
                    raise ValidationError(_('Bạn không có quyền xem bản ghi này!'))
            elif self.state == 'refuse':
                if self.env.user.id != self.create_uid.id and not self.has_approve_insider_news():
                    raise ValidationError(_('Bạn không có quyền xem bản ghi này!'))
        else:
            if self.state == 'approved':
                if not self.has_approve_insider_news() and not self.env.user.id == self.create_uid.id:
                    raise ValidationError(_('Bạn không có quyền xem bản ghi này!'))
            elif self.state == 'draft':
                if self.env.user.id != self.create_uid.id:
                    raise ValidationError(_('Bạn không có quyền xem bản ghi này!'))
            elif self.state == 'wait_approve':
                if self.env.user.id != self.create_uid.id:
                    if not self.has_approve_insider_news():
                        raise ValidationError(_('Bạn không có quyền xem bản ghi này!'))
            elif self.state == 'refuse':
                if self.env.user.id != self.create_uid.id:
                    if not self.has_approve_insider_news():
                        raise ValidationError(_('Bạn không có quyền xem bản ghi này!'))

    def __get_count_comment_parent(self):
        return self.env['insider.news.comment.v2'].get_count_comment_parent(insider_news_id=self.id)

    # count_parent_comment for limit parent comments
    def get_data_insider_news(self, count_parent_comment=1):
        lang = get_lang(self.env)
        liked = self.env['insider.news.liked'].search(
            [('news_id', '=', self.id), ('user_id', '=', self.env.user.id)])
        count_liked = self.env['insider.news.liked'].search_count([('news_id', '=', self.id)])
        count_comment = self.get_count_comment()
        count_comment_parent = self.__get_count_comment_parent()
        base_url = self.env['ir.config_parameter'].sudo().get_param('web.base.url')

        # time_post = self.get_time_post_new_insider()
        content = self._get_content()
        comments = self.__get_parent_comments_data(self.id, count_parent_comment)

        return {
            'id': self.id,
            'name': self.name or '',
            'code': self.code or '',
            'kind_of_news': {
                'id': self.kind_of_news_id.id,
                'name': self.kind_of_news_id.name,
                'sequence': self.kind_of_news_id.sequence,
                'active': self.kind_of_news_id.active or False,
                'is_competition': self.kind_of_news_id.is_competition or False,
                'links_name': self.kind_of_news_id.links_name or '',
                'links_url': self.kind_of_news_id.links_url or '',
                'banner': self.kind_of_news_id.banner_url
            },
            'content': content,
            'summary': self.summary or '',
            'hot_news': self.hot_news or '',
            'video_news': self.video_news,
            'video_link': self.video_link or '',
            'avatar': self.avatar_url,
            'slideshow': self._get_slideshow_data(),
            'liked': True if liked else False,
            'count_view': self.get_count_view(increase=False),
            'count_liked': count_liked,
            'count_comment': count_comment,
            'count_comment_parent': count_comment_parent,
            'create_date': lang.get_format_datetime_for_api(self.create_date, type='datetime_format'),
            'date_submit': lang.get_format_datetime_for_api(self.date_submit, type='datetime_format'),
            'state': self.__get_state_detail(self.state) or '',
            'status': self.__get_status(self.status) or '',
            'author': {
                'id': self.create_uid.id,
                'name': self.create_uid.name or '',
                'email': self.create_uid.login,
                'avatar': self.create_uid.get_avatar_url() or '',
            },
            'author_approve': {
                'id': self.author_approve_id.id,
                'name': self.author_approve_id.name or '',
                'email': self.author_approve_id.login,
                'avatar': self.author_approve_id.get_avatar_url() or '',
            },
            'comments': comments
        }

    def _get_content(self):
        redis_connector = self.env['redis.connector']
        expire_time = self.__get_config_expire_time()
        key_in_cache = self.__get_key_in_cache()
        content = redis_connector.get(key_in_cache)
        if content:
            redis_connector.set_expire(key_in_cache, expire_time)
            return content

        content = self.content or ''
        redis_connector.set(key_in_cache, content, expire_time)
        return content

    def __get_config_expire_time(self):
        expire_time = self.env['ir.config_parameter'].sudo().get_param('news_management.redis_content_expired_time',
                                                                       None)
        ONE_DAY_IN_INT = 86400
        expire_time = int(expire_time) if expire_time else ONE_DAY_IN_INT
        return expire_time

    def __get_parent_comments_data(self, news_id, count):
        return self.env['insider.news.comment.v2'].get_parent_comments_data(news_id, count)
        # return self.__get_parent_comments_data_v1(news_id, count)

    # def __get_parent_comments_data_v1(self, news_id, count):
    #     comments = self.env['insider.news.comment'].search([('news_id', '=', news_id), ('parent_id', '=', False)],
    #                                                        order='create_date DESC', limit=count)
    #     comments_data = []
    #     for cmt in comments:
    #         formated_comment_data = self.__format_comment_data(cmt)
    #         formated_comment_data['count_childs'] = self.env['insider.news.comment'].search_count(
    #             [("parent_id", "=", cmt.id)])
    #         comments_data.append(formated_comment_data)
    #     return comments_data

    def __format_comment_data(self, comment):
        lang = get_lang(self.env)
        create_uid = comment.create_uid
        department = create_uid.department_id
        formated_comment_data = {
            'id': comment.id,
            'name': comment.name,
            'author': {
                'id': create_uid.id,
                'employee_id': create_uid.employee_ids.ids,
                'name': create_uid.name,
                'email': create_uid.login,
                'department': {
                    'id': department.id or 0,
                    'name': department.name or '',
                    'code': department.code or ''
                },
                'avatar': create_uid.get_avatar_url() or ''
            },
            'create_date': lang.get_format_datetime_for_api(comment.create_date, type='datetime_format'),
        }
        return formated_comment_data

    def __get_status(self, status):
        mapping_status = {
            'public': 'Công khai',
            'undisclosed': 'Bỏ công khai'
        }
        return mapping_status.get(status)

    def __get_state_detail(self, code):
        state_style_list = self.env['access.info.screen'].get_states('insider.news', 'insider_news')
        return next((state_style for state_style in state_style_list if state_style['code'] == code), None)

    def get_buttons_record(self, view_type='web'):
        buttons = []
        permissions = self.env.user.get_user_permissions()
        screen_code = 'insider_news'
        if self.has_approve_insider_news():
            buttons = self.env['access.info.screen'].sudo().get_buttons(
                permissions, 'insider.news', screen_code, self.state)
        if self.has_crud_insider_news():
            buttons = self.env['access.info.screen'].sudo().get_buttons(
                permissions, 'insider.news', screen_code, self.state)
        return buttons[view_type] if buttons else buttons

    def _overwrite_buttons_insider_news_detail(self, buttons):
        if self.status == 'public':
            if self.state == 'wait_approve':
                if self.env.user.id != self.create_uid.id:
                    if self.has_approve_insider_news():
                        arr_buttons = []
                        for b in buttons:
                            if b['key'] not in ('action_send'):
                                arr_buttons.append(b)
                        return arr_buttons
        else:
            if self.state == 'wait_approve':
                if self.env.user.id != self.create_uid.id:
                    if self.has_approve_insider_news():
                        arr_buttons = []
                        for b in buttons:
                            if b['key'] not in ('action_send'):
                                arr_buttons.append(b)
                        return arr_buttons
            elif self.state == 'refuse':
                if self.env.user.id != self.create_uid.id:
                    if self.has_approve_insider_news():
                        return []

        return buttons

    def _get_fields_record(self, view_type='web'):
        fields = []
        permissions = self.env.user.get_user_permissions()
        screen_code = 'insider_news'
        if self.has_approve_insider_news():
            fields = self.env['access.info.screen'].sudo().get_fields(
                permissions, 'insider.news', screen_code)
        if self.has_crud_insider_news():
            fields = self.env['access.info.screen'].sudo().get_fields(
                permissions, 'insider.news', screen_code)
        return fields[view_type]

    # Count all comment of insider_new
    def get_count_comment(self):
        return self.env['insider.news.comment.v2'].get_count_comment(insider_news_id=self.id)
        # return self._get_count_comment_v1()

    # Count all comment of insider_new use postgres db
    # def _get_count_comment_v1(self):
    #     count_comment = self.env['insider.news.comment'].search_count([('news_id', '=', self.id)])
    #     return count_comment

    # API get list comment
    def get_data_news_comment(self, id, page=1, limit=5):
        """

        @param id:
        @param page:
        @param limit:
        @return:
        """
        # Prevent NoSQL injection
        if not isinstance(id, int):
            raise ValueError('Param `id` must be integer')
        if not isinstance(page, int):
            raise ValueError('Param `page` must be integer')
        if not isinstance(id, int):
            raise ValueError('Param `limit` must be integer')

        return self.env['insider.news.comment.v2'].get_data_news_comment(id, page, limit)
        # return self._get_data_news_comment_v1(id, page, limit)

    # API get list comment use postgres db
    # def _get_data_news_comment_v1(self, id, page=1, limit=5):
    #     limit = limit or self.env['config.insider.news'].search([], limit=1).count_comment or limit
    #     lang = get_lang(self.env)
    #     datas = []
    #     offset = limit * (page - 1)
    #     comments = self.env['insider.news.comment'].search([('news_id', '=', id), ('parent_id', '=', False)],
    #                                                        offset=offset, order='create_date DESC', limit=limit)
    #     total_record = self.env['insider.news.comment'].search([('news_id', '=', id), ('parent_id', '=', False)],
    #                                                            offset=offset, count=True)
    #     last_page = total_record <= offset + limit
    #
    #     for cmt in comments:
    #         count_childs = self.env['insider.news.comment'].search([('news_id', '=', id), ('parent_id', '=', cmt.id)],
    #                                                                count=True)
    #         format_comment_data = self.__format_comment_data(cmt)
    #         format_comment_data['count_childs'] = count_childs
    #         datas.append(format_comment_data)
    #     return {
    #         'records': datas,
    #         'total_record': total_record,
    #         'last_page': last_page,
    #     }

    # API get list child comment
    def get_childs_comment(self, id, cmt_id, page=1, limit=5):
        """

        @param id:
        @param cmt_id:
        @param page:
        @param limit:
        @return:
        """
        # Prevent NoSQL injection
        if not isinstance(id, int):
            raise ValueError('Param `id` must be integer!')
        if not isinstance(cmt_id, int):
            raise ValueError('Param `cmt_id` must be integer!')
        if not isinstance(page, int):
            raise ValueError('Param `page` must be integer!')
        if not isinstance(limit, int):
            raise ValueError('Param `limit` must be integer!')

        return self.env['insider.news.comment.v2'].get_childs_comment(id, cmt_id, page, limit)
        # return self._get_childs_comment_v1(id, cmt_id, page, limit)

    # API get list child comment use postgres db
    # def _get_childs_comment_v1(self, id, cmt_id, page=1, limit=5):
    #     get_lang(self.env)
    #     datas = []
    #     offset = limit * (page - 1)
    #
    #     comment_childs = self.env['insider.news.comment'].search([('news_id', '=', id), ('parent_id', '=', cmt_id)],
    #                                                              offset=offset, order='create_date DESC', limit=limit)
    #     total_record = self.env['insider.news.comment'].search([('news_id', '=', id), ('parent_id', '=', cmt_id)],
    #                                                            count=True)
    #     last_page = total_record <= offset + limit
    #     for cmt in comment_childs:
    #         format_comment_data = self.__format_comment_data(cmt)
    #         datas.append(format_comment_data)
    #
    #     return {
    #         'records': datas,
    #         'total_record': total_record,
    #         'last_page': last_page,
    #     }

    # API tạo bình luận
    def create_comment_news(self, id, data):
        return self.env['insider.news.comment.v2'].create_comment_news(id, data)
        # return self._create_comment_news_v1(id,data)

    # Create comment v1 use Postgresql DB
    # def _create_comment_news_v1(self, id, data):
    #     record = self.env['insider.news'].search([('id', '=', id)])
    #     if not record:
    #         raise ValidationError(_("Không tồn tại tin tức có id " + str(id) + '!'))
    #     if record.state != 'approved':
    #         raise ValidationError(_("Bài đăng %s không thuộc trạng thái được tạo bình luận!" % str(record.code)))
    #     parent_id = data.get('parent_id', False)
    #     name = data.get('name', False)
    #     if not name:
    #         raise ValidationError(_('Bạn chưa bình luận!'))
    #     new_cmt = self.env['insider.news.comment'].create({
    #         'name': name,
    #         'news_id': id,
    #         'parent_id': parent_id
    #
    #     })
    #     return new_cmt.id

    # API liked news
    def like_insider_news(self, id):
        record = self.env['insider.news'].search([('id', '=', id)])
        if not record:
            raise ValidationError(_("Không tồn tại tin tức có id " + str(id) + '!'))
        if record.state != 'approved':
            raise ValidationError(_("Bài đăng %s không thuộc trạng thái được thả tim!" % str(record.code)))
        liked = self.env['insider.news.liked'].search([('user_id', '=', self.env.user.id), ('news_id', '=', id)])
        if liked:
            raise ValidationError(_('Đã thích bài viết!'))
        new_like = self.env['insider.news.liked'].create({
            'user_id': self.env.user.id,
            'news_id': id
        })
        return new_like.id

    def unlike_insider_news(self, id):
        record = self.env['insider.news'].search([('id', '=', id)])
        if not record:
            raise ValidationError(_("Không tồn tại tin tức có id = " + str(id) + '!'))
        if record.state != 'approved':
            raise ValidationError(_("Bài đăng %s không thuộc trạng thái được bỏ tim!" % str(record.code)))
        liked = self.env['insider.news.liked'].search([('user_id', '=', self.env.user.id), ('news_id', '=', id)],
                                                      limit=1)
        if not liked:
            raise ValidationError(_('Bạn chưa thích bài viết!'))
        liked.unlink()
        return id

    # đếm số lượt tính cả lượt xem hiện tại
    def get_count_view(self, increase=True):
        redis_connector = self.env['redis.connector']
        count_view_cache_key = self._get_count_view_cache_key()
        count_view_cache = redis_connector.get(count_view_cache_key)
        count_view_db = self.count_view

        if count_view_cache is not None:
            try:
                count_view_cache = int(float(count_view_cache))
                count_view = max(count_view_cache, count_view_db)
            except (ValueError, TypeError):
                count_view = count_view_db
        else:
            count_view = count_view_db

        if not increase:
            return count_view

        if count_view_cache is not None:
            new_count_view = count_view + 1
            redis_connector.set(count_view_cache_key, new_count_view)
        else:
            new_count_view = count_view_db + 1 if count_view_db else 1
            redis_connector.set(count_view_cache_key, new_count_view)

        #   Search Job in Queue Save count view from cache to db
        #   If having record then return view to improve performance else create job save view
        des_search = f'insider.news({self.id},)'
        search_save_view_news = self.env['queue.job'].search(
            [('channel', '=', 'root.insider_news_save_count_view'), ('func_string', 'ilike', des_search),
             ('state', 'in', ['pending', 'enqueued'])])
        if search_save_view_news:
            return new_count_view

        # Save count view from cache to db and remove it from cache
        time_save_count_view_in_second = self.env['ir.config_parameter'].sudo().get_param(
            'sz_news_management.time_save_count_view_in_second')
        time_save_count_view_in_second = int(
            time_save_count_view_in_second) if time_save_count_view_in_second else 60 * 60
        self.with_delay(channel='root.insider_news_save_count_view',
                        eta=time_save_count_view_in_second)._save_count_view_from_cache()
        return new_count_view

    def _get_count_view_cache_key(self):
        return 'insider_news_count_view_%s' % str(self.id)

    # Save count view from cache to db and remove it from cache
    def _save_count_view_from_cache(self):
        redis_connector = self.env['redis.connector']
        key_in_cache = self._get_count_view_cache_key()
        count_view = redis_connector.get(key_in_cache)
        if count_view is not None:
            self.count_view = count_view
        self.env.cr.commit()
        redis_connector.remove(key_in_cache)

    # API lấy lấy danh sách (giao diện người quản lý)
    def get_insider_news_list(self, filter_conditions, limit=20, page=1, sort='create_date DESC'):
        domain = self.get_domain(filter_conditions)

        offset = limit * (page - 1)

        # phân quyền dữ liệu
        if self.has_approve_insider_news():
            domain.extend(['|', ('create_uid', '=', self.env.user.id), '&', ('state', '!=', 'draft'),
                           ('create_uid', '!=', self.env.user.id)])
        elif self.has_crud_insider_news():
            domain.extend([('create_uid', '=', self.env.user.id)])
        insider_news_list = self.search(domain, offset=offset, limit=limit, order=sort)
        total_record = self.search(domain, count=True)

        data = []
        count_liked_data = self._get_count_liked_data(insider_news_list.ids)
        count_comment_data = self._get_count_comment_data(insider_news_list.ids)
        for rec in insider_news_list:
            result = rec._get_data_admin_list_insider_news(count_liked_data, count_comment_data)
            data.append(result)

        last_page = total_record <= offset + limit

        # trả về danh sách buttons ở màn hình list theo quyền
        buttons = []
        if self.has_approve_insider_news():
            buttons.append(
                {'name': 'Xuất excel',
                 'code': 'export_excel',
                 'sequence': 5})

        if self.has_crud_insider_news():
            buttons.append({
                'name': 'Tạo mới',
                'code': 'create',
                'sequence': 1})
            buttons.append({
                'name': 'Xóa',
                'code': 'delete',
                'sequence': 2})

        if self.env.user.has_permission('sz_news_management.res_permissions_news_publish'):
            buttons.append({
                'name': 'Công khai',
                'code': 'public',
                'sequence': 3})
            buttons.append({
                'name': 'Bỏ công khai',
                'code': 'undisclosed',
                'sequence': 4})

        return {
            'records': data,
            'total_record': total_record,
            'last_page': last_page,
            'buttons': buttons
        }

    # interface data admin page list
    def _get_data_admin_list_insider_news(self, count_liked_data, count_comment_data):
        lang = get_lang(self.env)
        liked = self.env['insider.news.liked'].search(
            [('news_id', '=', self.id), ('user_id', '=', self.env.user.id)])
        count_liked = 0
        count_comment = 0
        for count in count_liked_data:
            if count.get('news_id', 0) == self.id:
                count_liked = count.get('total_likes', 0)
                break
        for count in count_comment_data:
            if count.get('news_id', 0) == self.id:
                count_comment = count.get('total_comments', 0)
                break
        # count_liked = self.env['insider.news.liked'].search_count([('news_id', '=', self.id)])
        # count_comment = self.get_count_comment()
        # count_comment_parent = self.__get_count_comment_parent()
        # base_url = self.env['ir.config_parameter'].sudo().get_param('web.base.url')

        return {
            'id': self.id,
            'name': self.name or '',
            'code': self.code or '',
            'kind_of_news': {
                'id': self.kind_of_news_id.id,
                'name': self.kind_of_news_id.name,
                # 'sequence': self.kind_of_news_id.sequence,
                'active': self.kind_of_news_id.active or False,
                'is_competition': self.kind_of_news_id.is_competition or False,
                # 'links_name': self.kind_of_news_id.links_name or '',
                # 'links_url': self.kind_of_news_id.links_url or '',
                # 'banner': self.kind_of_news_id.banner_url
            },
            'summary': self.summary or '',
            'hot_news': self.hot_news or '',
            'avatar': self.avatar_url,
            'liked': True if liked else False,
            'count_view': self.get_count_view(increase=False),
            'count_liked': count_liked,
            'count_comment': count_comment,
            # 'count_comment_parent': count_comment_parent,
            'create_date': lang.get_format_datetime_for_api(self.create_date, type='datetime_format'),
            'date_submit': lang.get_format_datetime_for_api(self.date_submit, type='datetime_format'),
            'state': self.__get_state_detail(self.state) or '',
            'status': self.__get_status(self.status) or '',
            'author': {
                'id': self.create_uid.id,
                'name': self.create_uid.name or '',
                'email': self.create_uid.login,
                'avatar': self.create_uid.get_avatar_url() or '',
            },
            'author_approve': {
                'id': self.author_approve_id.id,
                'name': self.author_approve_id.name or '',
                'email': self.author_approve_id.login or '',
                'avatar': self.author_approve_id.get_avatar_url() or '',
            }
        }

    def get_domain(self, filter_conditions):
        domain = []

        state = filter_conditions.get('state', False)
        status = filter_conditions.get('status', False)
        kind_of_news_id = filter_conditions.get('kind_of_news_id', False)
        keyword = filter_conditions.get('keyword', False)
        date_submit = filter_conditions.get('date_submit', False)
        create_date = filter_conditions.get('create_date', False)
        author_id = filter_conditions.get('author_id', False)
        hot_news = filter_conditions.get('hot_news', None)
        video_news = filter_conditions.get('video_news', None)
        tz = self.env['kind.line.tag.line']._get_tz_hours_diff()
        diff_tz = timedelta(hours=tz)

        if author_id:
            domain.extend([('create_uid', '=', author_id)])
        if state:
            domain.extend([('state', '=', state)])
        if status:
            domain.extend([('status', '=', status)])
        if kind_of_news_id:
            domain.extend([('kind_of_news_id', '=', kind_of_news_id)])
        if keyword:
            keyword = keyword.strip()
            domain.extend(
                ['|', '|', '|', ('name', 'ilike', keyword), ('code', 'ilike', keyword), ('text_content', 'ilike', keyword), ('create_uid.name', 'ilike', keyword)])
            # domain.extend([('name', 'ilike', keyword.strip())])
        if create_date:
            if len(create_date) == 1:
                from_date = datetime.strptime(create_date[0], '%Y-%m-%d') - diff_tz
                domain.extend([('create_date', '>=', from_date)])
            elif len(create_date) == 2:
                from_date = datetime.strptime(create_date[0], '%Y-%m-%d') - diff_tz
                to_date = datetime.strptime(create_date[1], '%Y-%m-%d') - diff_tz + timedelta(hours=24)
                domain.extend([('create_date', '>=', from_date), ('create_date', '<', to_date)])
        if date_submit:
            if len(date_submit) == 1:
                date_submit_from_date = datetime.strptime(date_submit[0], '%Y-%m-%d') - diff_tz
                domain.extend([('date_submit', '>=', date_submit_from_date)])
            elif len(date_submit) == 2:
                date_submit_from_date = datetime.strptime(date_submit[0], '%Y-%m-%d') - diff_tz
                date_submit_to_date = datetime.strptime(date_submit[1], '%Y-%m-%d') - diff_tz + timedelta(hours=24)
                domain.extend([('date_submit', '>=', date_submit_from_date), ('date_submit', '<', date_submit_to_date)])
        if hot_news is not None:
            domain.extend([('hot_news', '=', hot_news)])
        if video_news is not None:
            domain.extend([('video_news', '=', video_news)])

        return domain

    # API Màn hình dashboard
    def get_insider_news_dashboard(self):
        # tin nổi bật
        hot_news = self.get_hot_news()
        summary_insider_news_dashboard = self.summary_insider_news_dashboard()

        return {
            'hot_news': hot_news,
            'summary_insider_news_dashboard': summary_insider_news_dashboard,
        }

    # lấy các tin nổi bật đang public
    def get_hot_news(self):
        # limit = self.env['config.insider.news'].search([], limit=1).count_hot_news or 5
        data = []
        hot_news = self.env['insider.news'].search(
            [('state', '=', 'approved'), ('status', '=', 'public'), ('hot_news', '=', True)],
            order='date_submit DESC')
        for h in hot_news:
            data.append(h._get_data_dashboard_insider_news())
        return data

    # API 10. Sidebar – Cuộc thi
    def sidebar_competition_dashboard(self):
        base_url = self.env['ir.config_parameter'].sudo().get_param('web.base.url')
        data = []
        kind_of_news = self.env['kind.of.news'].search([('is_competition', '=', True)], order='sequence')
        for i in range(0, len(kind_of_news)):
            data_summary = []
            insider_news = self.env['insider.news'].search([('state', '=', 'approved'),
                                                            ('kind_of_news_id', '=', kind_of_news[i].id),
                                                            ('status', '=', 'public')],
                                                           order='date_submit DESC',
                                                           limit=5)
            for j in insider_news:
                data_summary.append(j._get_data_sidebar_insider_news())

            data.append({
                str(i + 1): {'data': data_summary},
                'kind_of_news': {
                    'id': kind_of_news[i].id,
                    'name': kind_of_news[i].name,
                    'sequence': kind_of_news[i].sequence,
                    'active': kind_of_news[i].active or False,
                    'is_competition': kind_of_news[i].is_competition or False,
                    'links_name': kind_of_news[i].links_name or '',
                    'links_url': kind_of_news[i].links_url or '',
                    'banner': self.kind_of_news_id.banner_url
                }
            })
        return {'records': data}

    # nhóm tin tức theo summary (chốt sẽ không lấy tin tức ở trong phần hot_news)
    def summary_insider_news_dashboard(self):
        base_url = self.env['ir.config_parameter'].sudo().get_param('web.base.url')
        data = []
        count_kind_of_news = self.env['config.insider.news'].search([], limit=1).count_kind_of_news or 2
        kind_of_news = self.env['kind.of.news'].search([('show_on_front_page', '=', True)], order='sequence',
                                                       limit=count_kind_of_news)
        for i in range(0, len(kind_of_news)):
            data_hot_news = False
            data_summary = []
            insider_news = self.env['insider.news'].search([('state', '=', 'approved'),
                                                            ('hot_news', '=', False),
                                                            ('kind_of_news_id', '=', kind_of_news[i].id),
                                                            ('status', '=', 'public')],
                                                           order='date_submit DESC',
                                                           limit=5)
            if len(insider_news) > 0:
                data_hot_news = insider_news[0]._get_data_dashboard_insider_news()
                for k in range(1, len(insider_news)):
                    data_summary.append(insider_news[k]._get_data_dashboard_insider_news())

            data.append({
                'data_hot_news': data_hot_news,
                'data_summary': data_summary,
                'kind_of_news': {
                    'id': kind_of_news[i].id,
                    'name': kind_of_news[i].name,
                    'sequence': kind_of_news[i].sequence,
                    'active': kind_of_news[i].active or False,
                    'is_competition': kind_of_news[i].is_competition or False,
                    'links_name': kind_of_news[i].links_name or '',
                    'links_url': kind_of_news[i].links_url or '',
                    'banner': self.kind_of_news_id.banner_url
                }
            })
        return data

    # interface data dashboard
    def _get_data_dashboard_insider_news(self):
        lang = get_lang(self.env)
        # count_liked = self.env['insider.news.liked'].search_count([('news_id', '=', self.id)])
        base_url = self.env['ir.config_parameter'].sudo().get_param('web.base.url')

        # time_post = self.get_time_post_new_insider()

        return {
            'id': self.id,
            'name': self.name or '',
            'code': self.code or '',
            'kind_of_news': {
                'id': self.kind_of_news_id.id,
                'name': self.kind_of_news_id.name,
                'is_competition': self.kind_of_news_id.is_competition or False,
                'links_url': self.kind_of_news_id.links_url or '',
                'banner': self.kind_of_news_id.banner_url
            },
            'summary': self.summary or '',
            'avatar': self.avatar_url,
            'count_view': self.get_count_view(False),
            # 'count_liked': count_liked,
            'create_date': lang.get_format_datetime_for_api(self.create_date, type='datetime_format'),
            'date_submit': lang.get_format_datetime_for_api(self.date_submit, type='datetime_format'),
            'author': {
                'id': self.create_uid.id,
                'name': self.create_uid.name or '',
                'email': self.create_uid.login,
                'avatar': self.create_uid.get_avatar_url() or '',
            }
        }

    # API lấy 5 tin mới nhất
    def get_sidebar_new_insider_news(self):
        count_new_news = self.env['config.insider.news'].search([], limit=1).count_new_news or 5
        data = []
        news = self.env['insider.news'].search([('state', '=', 'approved'), ('status', '=', 'public')],
                                               order='date_submit DESC', limit=count_new_news)
        for i in news:
            data.append(i._get_data_sidebar_insider_news())
        return {'records': data}

    # API lấy 5 tin yêu thích
    def get_sidebar_max_liked_insider_news(self):
        data = []
        # query số lượng count liked nhiều nhất theo từng bài viết
        query = '''SELECT NEWS_ID,
                          COUNT(1) X
                    FROM INSIDER_NEWS_LIKED LIKED
                    INNER JOIN INSIDER_NEWS NEWS ON NEWS.ID = LIKED.NEWS_ID 
                    GROUP BY NEWS_ID
                    ORDER BY X DESC
                    LIMIT 5'''
        self.env.cr.execute(query)
        results = self.env.cr.fetchall()
        news_id = [r[0] for r in results]
        new_records = self.env['insider.news'].search([('id', 'in', news_id)])
        for r in results:
            new = new_records.filtered(lambda new_record: new_record.id == r[0])
            data.append(new._get_data_sidebar_insider_news())
        return {'records': data}

    # API lấy 5 tin xem nhiều nhất
    def get_sidebar_max_view_insider_news(self):
        data = []
        news = self.env['insider.news'].search(
            [('state', '=', 'approved'), ('status', '=', 'public'), ('count_view', '!=', False)],
            order='count_view DESC', limit=5)
        for i in news:
            data.append(i._get_data_sidebar_insider_news())
        return {'records': data}

    # API các bài viết liên quan (lấy 5 bài)
    def get_new_insider_depend(self, id, kind_of_news_id):
        count_news_depend = self.env['config.insider.news'].search([], limit=1).count_news_depend or 3
        data = []
        depend_news = self.env['insider.news'].search(
            [('id', '!=', id), ('kind_of_news_id', '=', kind_of_news_id), ('state', '=', 'approved'),
             ('status', '=', 'public')], order='date_submit DESC', limit=count_news_depend)
        count_liked_data = self._get_count_liked_data(depend_news.ids)
        count_comment_data = self._get_count_comment_data(depend_news.ids)
        for i in depend_news:
            data.append(self._prepare_news_data(i, count_liked_data, count_comment_data))
        return {'records': data}

    # interface data sidebar
    def _get_data_sidebar_insider_news(self):
        lang = get_lang(self.env)
        # count_liked = self.env['insider.news.liked'].search_count([('news_id', '=', self.id)])
        base_url = self.env['ir.config_parameter'].sudo().get_param('web.base.url')

        # time_post = self.get_time_post_new_insider()

        return {
            'id': self.id,
            'name': self.name or '',
            'code': self.code or '',
            'kind_of_news': {
                'id': self.kind_of_news_id.id,
                'name': self.kind_of_news_id.name,
                'is_competition': self.kind_of_news_id.is_competition or False,
                'links_url': self.kind_of_news_id.links_url or '',
                'banner': self.kind_of_news_id.banner_url
            },
            'summary': self.summary or '',
            'avatar': self.avatar_url,
            'count_view': self.get_count_view(increase=False),
            # 'count_liked': count_liked,
            'create_date': lang.get_format_datetime_for_api(self.create_date, type='datetime_format'),
            'date_submit': lang.get_format_datetime_for_api(self.date_submit, type='datetime_format'),
            'author': {
                'id': self.create_uid.id,
                'name': self.create_uid.name or '',
                'email': self.create_uid.login,
                'avatar': self.create_uid.get_avatar_url() or '',
            }
        }

    def get_time_post_new_insider(self):
        now = datetime.now()
        date_submit = self.date_submit or now
        time_post = self.convert_string_time(date_submit)
        return time_post

    def convert_string_time(self, date_submit):
        # + Nếu thời gian đăng bài > 5 ngày: hiển thị ngày giờ cụ thể
        # + Nếu 1 ngày <= thời gian đăng bài <= 5 ngày: hiển thị số ngày (ví dụ 5 ngày trước)
        # + Nếu 1h <= thời gian đăng bài < 24h: hiển thị số giờ (ví dụ 13 giờ trước)
        # + Nếu thời gian đăng bài < 1h: hiển thị số phút (ví dụ 30 phút trước)
        time_post = ''
        now = datetime.now()
        kc = now - date_submit
        if kc.days > 5:
            time_post = self.date_submit
        elif kc.days >= 1 and kc.days <= 5:
            time_post = str(kc.days) + ' ngày trước'
        elif kc.seconds < 86400 and kc.seconds >= 3600:
            time_post = str(kc.seconds // 3600) + ' giờ trước'
        elif kc.seconds >= 60 and kc.seconds < 3600:
            time_post = str(kc.seconds // 60) + ' phút trước'
        else:
            time_post = 'Vừa xong'
        return time_post

    # nhóm tin tức
    # lấy các tin theo nhóm kind_of_news_id
    # lấy 3 tin nổi bật, (không đủ lấy thêm bài viết mới nhất thuộc nhóm)
    def get_hot_news_insider_news_summary(self, kind_of_news_id):
        data = []
        ids = []
        hot_news = self.env['insider.news'].search([('state', '=', 'approved'),
                                                    ('status', '=', 'public'),
                                                    ('kind_of_news_id', '=', kind_of_news_id),
                                                    ('hot_news', '=', True)],
                                                   order='date_submit DESC', limit=3)
        if len(hot_news) == 3:
            for i in hot_news:
                data.append(i._get_data_summary_insider_news())
                ids.append(i.id)
        else:
            for i in hot_news:
                data.append(i._get_data_summary_insider_news())
                ids.append(i.id)
            news = self.env['insider.news'].search([('state', '=', 'approved'),
                                                    ('status', '=', 'public'),
                                                    ('kind_of_news_id', '=', kind_of_news_id),
                                                    ('hot_news', '=', False)],
                                                   order='date_submit DESC', limit=3 - len(hot_news))
            for i in news:
                ids.append(i.id)
                data.append(i._get_data_summary_insider_news())
        return [data, ids]

    # API lấy danh sách bài viết theo summary Các tin khác
    def get_insider_news_summary(self, kind_of_news_id, ids):
        domain = [('kind_of_news_id', '=', kind_of_news_id), ('state', '=', 'approved'), ('status', '=', 'public'),
                  ('id', 'not in', ids)]
        insider_news_list = self.search(domain, limit=3, order='date_submit DESC')
        data = []
        for rec in insider_news_list:
            result = rec._get_data_summary_insider_news()
            data.append(result)

        return data

    # API tổng hợp danh sách hiển thị trong phần nhóm theo loại tin tức
    def get_data_insider_news_summary(self, kind_of_news_id):
        data = self.get_hot_news_insider_news_summary(kind_of_news_id)
        return {
            'hot_news': data[0],
            'other_news': self.get_insider_news_summary(kind_of_news_id, data[1])
        }

    # interface data summary
    def _get_data_summary_insider_news(self):
        lang = get_lang(self.env)
        # count_liked = self.env['insider.news.liked'].search_count([('news_id', '=', self.id)])
        base_url = self.env['ir.config_parameter'].sudo().get_param('web.base.url')

        return {
            'id': self.id,
            'name': self.name or '',
            'code': self.code or '',
            'kind_of_news': {
                'id': self.kind_of_news_id.id,
                'name': self.kind_of_news_id.name,
                'is_competition': self.kind_of_news_id.is_competition or False,
                'links_url': self.kind_of_news_id.links_url or '',
                'banner': self.kind_of_news_id.banner_url
            },
            'summary': self.summary or '',
            'avatar': self.avatar_url,
            'count_view': self.get_count_view(increase=False),
            # 'count_liked': count_liked,
            'create_date': lang.get_format_datetime_for_api(self.create_date, type='datetime_format'),
            'date_submit': lang.get_format_datetime_for_api(self.date_submit, type='datetime_format'),
            'author': {
                'id': self.create_uid.id,
                'name': self.create_uid.name or '',
                'email': self.create_uid.login,
                'avatar': self.create_uid.get_avatar_url() or '',
            }
        }

    # 2 quyền được tạo và phê duyệt
    def has_crud_insider_news(self):
        if self.env.user.has_permission('sz_news_management.res_permissions_news_user'):
            return True
        else:
            return False

    def has_approve_insider_news(self):
        if self.env.user.has_permission('sz_news_management.res_permissions_news_approval'):
            return True
        else:
            return False

    # CRUD News
    def create_insider_news(self, data):

        name = data.get('name', False)
        kind_of_news_id = data.get('kind_of_news_id', False)
        summary = data.get('summary', False)
        hot_news = data.get('hot_news', False)
        video_news = data.get('video_news', False)
        video_link = data.get('video_link', '')
        avatar = data.get('avatar', False)
        slideshow = data.get('slideshow', [])
        content = data.get('content', False)
        new_content = self._get_new_content(content)
        avatar_url = self._upload_azure_blob(avatar)

        vals = {
            'name': name,
            'kind_of_news_id': kind_of_news_id,
            'summary': summary,
            'hot_news': hot_news,
            'video_news': video_news,
            'video_link': video_link,
            # 'avatar': avatar or False,
            'avatar_url': avatar_url,
            'content': new_content,
        }
        if slideshow:
            slideshow_vals = []
            for slide in slideshow:
                slide_url = self._upload_azure_blob(slide)
                slideshow_vals.append((0, 0, {'url': slide_url}))
            vals['image_ids'] = slideshow_vals

        self._validate_record_insider_news(vals)

        insider_news = self.create(vals)
        return insider_news.id

    def _validate_record_insider_news(self, obj: dict) -> None:
        if not obj['name']:
            raise ValidationError('Vui lòng nhập tên tin tức!')
        if not obj['kind_of_news_id']:
            raise ValidationError('Vui lòng chọn nhóm tin!')
        # if not obj['content']:
        #     raise ValidationError('Vui lòng nhập nội dung bài đăng!')
        if not obj['summary']:
            raise ValidationError('Vui lòng nhập tóm tắt tin tức!')
        if not obj['avatar_url']:
            raise ValidationError('Vui lòng chọn avatar!')

    def update_insider_news(self, id, data):

        record = self.env['insider.news'].search([('id', '=', id)])
        if not record:
            raise ValidationError('Không tồn tại tin tức có id ' + str(id) + '!')
        if record.state == 'draft' and record.create_uid.id != self.env.user.id:
            raise ValidationError('Chỉ người tạo mới được sửa bản ghi ở trạng thái Nháp!')
        if record.state in ('wait_approve', 'approved') and not self.has_approve_insider_news():
            raise ValidationError('Bạn không có quyền thực hiện thao tác này!')

        name = data.get('name', record.name)
        kind_of_news_id = data.get('kind_of_news_id', record.kind_of_news_id.id)
        summary = data.get('summary', record.summary)
        hot_news = data.get('hot_news', record.hot_news)
        video_news = data.get('video_news', record.video_news)
        video_link = data.get('video_link', record.video_link)
        avatar = data.get('avatar', record.avatar)
        content = data.get('content', record.content)
        new_content = record._get_new_content(content)

        if avatar:
            avatar_url = self._upload_azure_blob(avatar)
        else:
            avatar_url = record.avatar_url

        vals = {
            'name': name,
            'kind_of_news_id': kind_of_news_id,
            'summary': summary,
            'hot_news': hot_news,
            'video_news': video_news,
            'video_link': video_link,
            # 'avatar': avatar,
            'avatar_url': avatar_url,
            'content': new_content
        }

        self._validate_record_insider_news(vals)

        is_change_content = vals['content'] != record.content
        record.write(vals)
        slideshow = data.get('slideshow', False)
        if slideshow:
            record._update_slideshow_list(slideshow)
        return id

    def __cache_content(self) -> None:
        self.ensure_one()
        if not self.id:
            return
        expire_time = self.__get_config_expire_time()
        key_in_cache = self.__get_key_in_cache()
        self.env['redis.connector'].set(key_in_cache, self.content, expire_time)

    def __get_key_in_cache(self):
        return 'systemz_insider_news.content_' + str(self.code)

    def _upload_azure_blob(self, data, filename=None):
        """

        @param data:
        @param filename:
        @return:
        """
        if not data:
            return False

        if isinstance(data, str):
            if data.startswith('http'):
                # Not need to convert to url since is cdn url already
                return data
            data = data.encode()
        mine_type = None
        if filename is None:
            # file_type = self.env['ir.attachment']._get_file_type(data)
            mine_type = guess_mimetype(base64.b64decode(data))
            if mine_type not in (
                'image/apng', 'image/gif', 'image/jpeg',
                'image/png', 'image/webp',
                # 'image/svg', 'image/svg+xml',
                'image/bmp', 'image/x-icon'
            ):
                raise ValidationError(
                    _('File Formats Is Wrong! Allowed file formats for photo IDs are APNG, JPEG, PNG, JPG, GIF, ICO, WEBP, JFIF, PJPEG, PJP, BMP, CUR'))
            file_extension = FILE_EXTENSIONS.get(mine_type)
            filename = f'{str(round(time.time() * 1000))}.{file_extension}'
        cdn_url = self.env['azure.blob.file'].upload_base64_image(data, filename, mine_type)
        return cdn_url

    # input: raw content
    # detect base64 image from content
    # upload azure blob
    # output: content have replaced base64 data with url from azure blob
    def _get_new_content(self, content):
        if not content or content.strip() == '':
            return ''

        base64_in_img_tags = self._detect_base64_in_image_tag(content)
        # azure_blob_file_uploader = self.env['azure.blob.file']
        for i in range(len(base64_in_img_tags)):
            base64_in_img_tag = base64_in_img_tags[i]
            # file_name = str(self.env.user.id) + '/' + str(
            #     round(time.time() * 1000))  # user_id as folder, timestamp as filename

            # url_in_blob = azure_blob_file_uploader.upload_base64_image(self._get_raw_base64(base64_in_img_tag), file_name)
            url_in_blob = self._upload_azure_blob(self._get_raw_base64(base64_in_img_tag))
            # url_in_blob = azure_blob_file_uploader.get_base_url() + '/' + file_name
            content = content.replace(base64_in_img_tag, url_in_blob)
        return content

    # list item with item is src attribute of img tag
    def _detect_base64_in_image_tag(self, html_source) -> list:
        if not isinstance(html_source, str):
            return []
        pat = re.compile(r'<img [^>]*src="([^"]+)')
        imgs = pat.findall(html_source)
        return [img for img in imgs if self.is_base64_img(img)]

    def _detect_cdn_image_tag(self, html_source) -> list:

        if not isinstance(html_source, str):
            return []
        pat = re.compile(r'<img [^>]*src="([^"]+)')
        imgs = pat.findall(html_source)
        cdn_url = self.env['ir.config_parameter'].sudo().get_param('cdn_insider_news.url')
        return [img for img in imgs if self.is_cdn_img(img, cdn_url)]

    def is_base64_img(self, content: str) -> bool:
        return bool(re.compile(r'data:image/\w+;base64').search(content))

    def is_cdn_img(self, content: str, cdn_base_url) -> bool:
        return cdn_base_url in content

    def _get_raw_base64(self, content: str):
        return re.sub(r'data:image/\w+;base64,', '', content)
    #
    # def _get_img_src_from_tag(self, content: str):
    #     match = re.search(r'src="([^"]*)"', content)
    #     if match:
    #         return match.group(1)
    #     else:
    #         return None

    def delete_insider_news(self, ids):

        records = self.env['insider.news'].search([('id', 'in', ids)])

        if not isinstance(ids, list) or len(ids) == 0:
            raise ValidationError(
                'Vui lòng tích chọn bài đăng!')

        if len(ids) != len(records.ids):
            raise ValidationError(
                'Không tồn tại các tin tức có id ' + str([item for item in ids if item not in records.ids]) + '!')

        non_deleted_records = [record for record in records if record.state != 'draft' and record.status != 'undisclosed']
        if len(non_deleted_records):
            raise ValidationError(
                "Bài đăng %s không thuộc trạng thái hoặc tình trạng được xóa!" % str([record.code for record in non_deleted_records]))

        non_permission_records = [record for record in records if record.create_uid.id != self.env.user.id]
        if len(non_permission_records):
            raise ValidationError('Bạn không có quyền xóa bài đăng của người khác, mã bài đăng ' + str(
                [record.code for record in non_permission_records]))

        records.remove_cache_content()
        for record in records:
            record.unlink()
        return ids

    def remove_cache_content(self):
        redis_connector = self.env['redis.connector']
        for r in self:
            key_in_cache = r.__get_key_in_cache()
            redis_connector.remove(key_in_cache)

    def notify_for_user(self, type=''):
        if not type:
            raise ValidationError('Không tìm thấy hành động phù hợp')

        self.env['bas.push.noti'].action_push_noti(action_type=type, res_id=self.id)

    def approved_insider_news(self, id):

        record = self.env['insider.news'].search([('id', '=', id)])
        if not record:
            raise ValidationError('Không tồn tại tin tức có id ' + str(id) + '!')
        if record.state != 'wait_approve':
            raise ValidationError(_("Bài đăng %s không thuộc trạng thái được phê duyệt!" % str(record.code)))

        record.write({
            'state': 'approved',
            'author_approve_id': self.env.user.id,
            'status': 'public',
            'date_submit': datetime.now()})
        record.notify_for_user(type='approved_post')
        return id

    def action_approve_news_list(self, ids):
        records = self.env['insider.news'].search([('id', 'in', ids)])

        not_wait_approve_records = [record for record in records if record.state != 'wait_approve']
        if len(not_wait_approve_records) > 0 and len(records) > 0:
            raise ValidationError(_("Bài đăng %s không thuộc trạng thái được phê duyệt!" % str([record.code for record in not_wait_approve_records])))

        for r in records:
            r.write({
            'state': 'approved',
            'author_approve_id': self.env.user.id,
            'status': 'public',
            'date_submit': datetime.now()})
        return ids

    def refuse_insider_news(self, id, reason_refuse):

        record = self.env['insider.news'].search([('id', '=', id)])
        if not record:
            raise ValidationError('Không tồn tại tin tức có id ' + str(id) + '!')
        if reason_refuse == '':
            raise ValidationError('Thiếu lý do từ chối!')
        if record.state != 'wait_approve':
            raise ValidationError(_("Bài đăng %s không thuộc trạng thái được từ chối!" % str(record.code)))
        record.write({'state': 'refuse',
                      'reason_refuse': reason_refuse})
        record.create_comment_insider_news(self.env.user, id, f"Lý do từ chối: {reason_refuse}", [])
        record.notify_for_user(type='refuse_post')
        return id

    def send_insider_news(self, id):

        record = self.env['insider.news'].search([('id', '=', id)])

        if not record:
            raise ValidationError('Không tồn tại tin tức có id ' + str(id) + '!')

        # người tạo mới được gửi
        if self.env.user.id != record.create_uid.id:
            raise ValidationError('Bạn không có quyền gửi bài viết này!')

        if record.state != 'draft':
            raise ValidationError(_("Bài đăng %s không thuộc trạng thái được gửi phê duyệt!" % str(record.code)))

        record.write({'state': 'wait_approve'})
        # record.notify_for_user(type='request_approval_post')
        return id

    def set_draft_insider_news(self, id):

        record = self.env['insider.news'].search([('id', '=', id)])

        if not record:
            raise ValidationError('Không tồn tại tin tức có id ' + str(id) + '!')

        # người tạo mới được gửi
        if self.env.user.id != record.create_uid.id:
            raise ValidationError('Bạn không có quyền thực hiện thao tác này!')
        if record.state != 'refuse':
            raise ValidationError(_("Bài đăng %s không được chuyển trạng thái nháp!" % str(record.code)))
        record.write({'state': 'draft'})
        return id

    # API action public or undisclosed cho nhiều bài viết
    def action_public_insider_news(self, ids):
        records = self.env['insider.news'].search([('id', 'in', ids)])

        not_approved_records = [record for record in records if record.state != 'approved']
        if len(records) > 0 and len(not_approved_records) > 0:
            raise ValidationError(_("Bài đăng %s không thuộc trạng thái được công khai!" % str(
                [record.code for record in not_approved_records])))

        for r in records:
            r.write({
                'date_submit': datetime.now(),
                'status': 'public'
            })
        return ids

    def action_undisclosed_insider_news(self, ids):
        records = self.env['insider.news'].search([('id', 'in', ids)])

        not_approved_records = [record for record in records if record.state != 'approved']
        if len(records) > 0 and len(not_approved_records) > 0:
            raise ValidationError(_("Bài đăng %s không thuộc trạng thái được bỏ công khai!" % str(
                [record.code for record in not_approved_records])))

        for r in records:
            r.status = 'undisclosed'
        return ids

    # API tìm kiếm bài viết màn hình chung
    def search_insider_news(self, filter_conditions, limit=10, page=1):
        domain = self.get_domain(filter_conditions)
        offset = limit * (page - 1)
        domain.extend([('state', '=', 'approved'), ('status', '=', 'public')])
        insider_news_list = self.search(domain, offset=offset, limit=limit, order='date_submit DESC, id DESC')
        total_record = self.search(domain, count=True)

        data = []
        for rec in insider_news_list:
            result = rec._get_data_timeline_insider_news()
            data.append(result)

        last_page = total_record <= offset + limit

        return {
            'records': data,
            'total_record': total_record,
            'last_page': last_page,
        }

    def _get_data_timeline_insider_news(self, count_parent_comment=1):
        lang = get_lang(self.env)
        liked = self.env['insider.news.liked'].search(
            [('news_id', '=', self.id), ('user_id', '=', self.env.user.id)])
        count_liked = self.env['insider.news.liked'].search_count([('news_id', '=', self.id)])
        count_comment = self.get_count_comment()
        count_comment_parent = self.__get_count_comment_parent()
        base_url = self.env['ir.config_parameter'].sudo().get_param('web.base.url')

        # time_post = self.get_time_post_new_insider()

        comments = self.__get_parent_comments_data(self.id, count_parent_comment)

        return {
            'id': self.id,
            'name': self.name or '',
            'code': self.code or '',
            'kind_of_news': {
                'id': self.kind_of_news_id.id,
                'name': self.kind_of_news_id.name,
                'is_competition': self.kind_of_news_id.is_competition or False,
                'links_url': self.kind_of_news_id.links_url or '',
                'banner': self.kind_of_news_id.banner_url
            },
            'summary': self.summary or '',
            'avatar': self.avatar_url,
            'liked': True if liked else False,
            'count_view': self.get_count_view(increase=False),
            'count_liked': count_liked,
            'count_comment': count_comment,
            'count_comment_parent': count_comment_parent,
            'create_date': lang.get_format_datetime_for_api(self.create_date, type='datetime_format'),
            'date_submit': lang.get_format_datetime_for_api(self.date_submit, type='datetime_format'),
            'author': {
                'id': self.create_uid.id,
                'name': self.create_uid.name or '',
                'email': self.create_uid.login,
                'avatar': self.create_uid.get_avatar_url() or '',
            },
            'comments': comments
        }

    def get_news_link(self):
        """ todo: wait url from FE """
        base_url = self.env['ir.config_parameter'].sudo().get_param('web.base.fe_url')
        record_url = base_url + '/detail-business/' + str(self.id)
        return record_url

    def get_approval_email_list(self):
        """ get email list of users in post approval group """
        approval_permission_id = self.env.ref('sz_news_management.res_permissions_news_approval').id
        # search danh sách users có quyền approval tin tức
        users = self.env.user.get_list_user_has_permission(ext_id_str='sz_news_management.res_permissions_news_approval')
        return users.mapped('email_formatted')

    # khai báo button phục vụ BE
    def button_send_insider_news(self):
        self.send_insider_news(self.id)

    def button_approved_insider_news(self):
        self.approved_insider_news(self.id)

    def button_refuse_insider_news(self):
        self.refuse_insider_news(self.id, 'Từ chối')

    def button_set_draft_insider_news(self):
        self.set_draft_insider_news(self.id)

    def button_action_public_insider_news(self):
        self.action_public_insider_news([self.id])

    def button_action_undisclosed_insider_news(self):
        self.action_undisclosed_insider_news([self.id])

    def get_messages_api(self, id):
        # base_url = self.env['ir.config_parameter'].sudo().get_param('web.base.url')
        lang = get_lang(self.env)
        text = re.compile('<[^<]+?>')

        record = self.env['insider.news'].search([('id', '=', id)])

        messages = []
        if record.status != 'public' and record.create_uid.id != self.env.user.id:
            return []
        for mess in record.message_ids:
            # body = re.sub(text, '', mess.body)
            body = tools.html2plaintext(mess.body or '')
            body = body.strip()

            if not body and not mess.attachment_ids.ids:
                tracking_fields = mess.sudo().tracking_value_ids
                if tracking_fields:
                    converted_plain_texts = []
                    for tracking_field in tracking_fields:
                        converted_plain_text = self.__convert_tracking_field_2_plain_text(tracking_field)
                        converted_plain_texts.append(converted_plain_text)
                    body = '<br/>'.join(converted_plain_texts)
                    # body=tools.html2plaintext(body)

            create_uid = mess.create_uid

            history_attachment = []
            for mess_att in mess.attachment_ids:
                att_val = self.__get_obj_attachment_detail(mess_att)
                history_attachment.append(att_val)

            # write_uid_avatar_attachment = self.env['ir.attachment'].sudo().search(
            #     [('res_id', '=', mess.write_uid.partner_id.id), ('res_field', '=', 'image_128'),
            #      ('res_model', '=', 'res.partner')],
            #     limit=1)

            mess_val = {
                'create_uid': {
                    'id': mess.create_uid.id or 0,
                    'name': mess.create_uid.name or '',
                    'avatar': mess.create_uid.get_avatar_url()
                },
                'write_uid': {
                    'id': mess.create_uid.id or 0,
                    'name': mess.create_uid.name or '',
                    'avatar': mess.create_uid.get_avatar_url()
                },
                'write_date': lang.get_format_datetime_for_api(mess.write_date, type='datetime_format'),
                'comment': body,
                'attachments': history_attachment
            }
            messages.append(mess_val)
        return messages

    def __convert_tracking_field_2_plain_text(self, tracking_field):
        old_value = ''
        new_value = ''
        if tracking_field.field_type == 'integer':
            old_value = tracking_field.old_value_integer
            new_value = tracking_field.new_value_integer
        elif tracking_field.field_type == 'float':
            old_value = tracking_field.old_value_float
            new_value = tracking_field.new_value_float
        elif tracking_field.field_type in ('char', 'many2one', 'selection'):
            old_value = tracking_field.old_value_char
            new_value = tracking_field.new_value_char
        elif tracking_field.field_type == 'text':
            old_value = tracking_field.old_value_text
            new_value = tracking_field.new_value_text
        elif tracking_field.field_type == 'datetime':
            old_value = tracking_field.old_value_datetime
            new_value = tracking_field.new_value_datetime

        plain_text_converted = str(tracking_field.field_desc) + ': ' + str(old_value) + ' -> ' + str(
            new_value)
        return plain_text_converted

    def __get_obj_attachment_detail(self, mess_att):
        # comment_att_url = mess_att.local_url
        # comment_attachment_url = '{}{}'.format(base_url, comment_att_url)
        lang = get_lang(self.env)

        att_val = {
            'id': mess_att.id,
            'name': mess_att.name,
            # 'url': comment_attachment_url,
            'create_date': lang.get_format_datetime_for_api(mess_att.create_date, type='datetime_format'),
            'create_uid': {
                'id': mess_att.create_uid.id,
                'name': mess_att.create_uid.name,
            },
            'file_size': mess_att.file_size,
        }
        return att_val

    # Tạo ghi chú
    def create_comment_insider_news(self, user, insider_news_id, comment, file):
        record = self.search([('id', '=', insider_news_id)])
        if not record:
            return_data = json.dumps({
                        "jsonrpc": "2.0",
                        "id": "null",
                        "result": {
                            'RESULT': _('ERROR'),
                            'MESSAGE': _('Không có thông tin chi tiết tin tức!'),
                            'STATUS_CODE': '05'
                        }
                    })
            return return_data
        if record.status != 'public' and record.create_uid.id != user.id:
            return_data = json.dumps({
                        "jsonrpc": "2.0",
                        "id": "null",
                        "result": {
                            'RESULT': _('ERROR'),
                            'MESSAGE': _('Bài viết chưa được công khai!'),
                            'STATUS_CODE': '05'
                        }
                    })
            return return_data

        res = self.create_comment_record(user, record, comment, file)
        return res

    def report_list(self, login, params):
        params = json.loads(params)
        filter_conditions = params['filter_conditions']
        sort = params['sort'] if 'sort' in params else 'create_date DESC'
        domain = self.get_domain(filter_conditions)

        # phân quyền dữ liệu
        if self.has_approve_insider_news():
            domain.extend(['|', ('create_uid', '=', self.env.user.id), '&', ('state', '!=', 'draft'),
                           ('create_uid', '!=', self.env.user.id)])
        elif self.has_crud_insider_news():
            domain.extend([('create_uid', '=', self.env.user.id)])

        insider_news_list = self.search(domain, order=sort)
        data_exports = self._convert_data_exports(insider_news_list)
        file = _create_excel_file(data_exports)

        export_file_name = "Danh sách tin tức %s.xlsx" % self._get_current_date()
        return file.read(), export_file_name

    def _convert_data_exports(self, records) -> list:
        data_exports = []
        lang = get_lang(self.env)
        ids = records.ids
        comment_mongo_connector = self.env['mongodb.connector'].search([('code', '=', 'insider_news_comment')])
        dict_comments = {}
        data = comment_mongo_connector.mongo_aggregation([{"$group": {"_id": "$news_id", "sum": {"$sum": 1}}}])
        for id in ids:
            count_comment_parents = 0
            for d in data:
                if d['_id'] == id:
                    count_comment_parents = d['sum']
                    data.remove(d)
                    break
            query = {'news_id': id, 'active': True}
            pipeline_count_childs = [
                {'$match': query},
                {'$unwind': "$replies"},
                {'$match': {'replies.active': True}},
                {'$count': 'total'}
            ]
            data_comment_count_childs = comment_mongo_connector.mongo_aggregation(pipeline_count_childs)
            count_comment_childs = data_comment_count_childs[0]['total'] if data_comment_count_childs else 0
            dict_comments.update({str(id): count_comment_parents + count_comment_childs})

        for record in records:
            count_liked = self.env['insider.news.liked'].search_count([('news_id', '=', record.id)])
            count_comment = dict_comments.get(str(record.id), 0)
            state = record.__get_state_detail(record.state)
            data_export = {
                'id': record.id,
                'name': record.name or '',
                'code': record.code or '',
                'kind_of_news': {
                    'name': record.kind_of_news_id.name,
                },
                'count_view': record.count_view,
                'count_liked': count_liked,
                'count_comment': count_comment,
                'create_date': datetime.strftime(self.env['request.schedule'].convert_datetime_utc_to_local(record.create_date), '%d/%m/%Y %H:%M') if record.create_date else '',
                'date_submit': datetime.strftime(self.env['request.schedule'].convert_datetime_utc_to_local(record.date_submit), '%d/%m/%Y %H:%M') if record.date_submit else '',
                'state': state['name'] if state is not None else '',
                'status': record.__get_status(record.status) or '',
                'author': {
                    'id': record.create_uid.id,
                    'name': record.create_uid.name or '',
                    'email': record.create_uid.login,
                    'avatar': record.create_uid.get_avatar_url() or '',
                },
                'author_approve': {
                    'id': record.author_approve_id.id,
                    'name': record.author_approve_id.name or '',
                    'email': record.author_approve_id.login or '',
                    'avatar': record.author_approve_id.get_avatar_url() or '',
                },
            }
            data_exports.append(data_export)

        return data_exports

    def _get_current_date(self):
        date_format = get_lang(self.env).date_format
        return date.today().strftime(date_format)

    # action download file attachment
    def action_download_attachment(self, insider_new_id, attachment_ids):
        self.__check_permission_download_attachment(insider_new_id, attachment_ids)

        attachment_obj = self.env['ir.attachment'].sudo().search([('id', 'in', attachment_ids)])
        list_file = []
        for attach in attachment_obj:
            val = {
                'file_name': attach.name,
                'write_date': attach.write_date.strftime('%Y-%m-%d %H:%M:%S') if attach.write_date else '',
                'file_size': attach.file_size,
                'file_type': attach.mimetype,
                'b64_file': attach.datas,
            }
            list_file.append(val)
        return_data = {
            'RESULT': _('SUCCESS'),
            'MESSAGE': _('Tải file thành công!'),
            'list_file': list_file
        }
        return return_data

    def __check_permission_download_attachment(self, insider_new_id, attachment_ids) -> None:
        insider_new = self.search([('id', '=', insider_new_id)])
        if not insider_new:
            raise ValidationError(_('insider_new_id không hợp lệ!'))

        insider_new._check_permission_insider_news_detail()

        record_attachment_ids = insider_new.message_ids.attachment_ids.ids
        are_all_attachment_ids_valid = all(
            [(attachment_id in record_attachment_ids) for attachment_id in attachment_ids])
        if not are_all_attachment_ids_valid:
            raise ValidationError(_('Params invalid!'))

    def delete_comment_new(self, id):
        return self.env['insider.news.comment.v2'].delete_comment_new(id)

    # API lấy lấy danh sách (giao diện hiển thị cho người dùng)
    def get_news_list_data(self, filter_conditions, limit=20, page=1, sort='create_date DESC'):
        domain = self.get_domain(filter_conditions)
        domain.extend([('state', '=', 'approved'), ('status', '=', 'public')])
        offset = limit * (page - 1)
        insider_news_list = self.search(domain, offset=offset, limit=limit, order=sort)
        total_record = self.search_count(domain)
        data = []
        count_liked_data = self._get_count_liked_data(insider_news_list.ids)
        count_comment_data = self._get_count_comment_data(insider_news_list.ids)
        for rec in insider_news_list:
            data.append(self._prepare_news_data(rec, count_liked_data, count_comment_data))
        return {
            'records': data,
            'total_record': total_record,
        }

    def _get_count_liked_data(self, news_ids=[]):
        where_condition = ''
        if len(news_ids) > 0:
            if len(news_ids) == 1:
                where_condition = f' AND news_id = {news_ids[0]}'
            else:
                where_condition = f' AND news_id in {tuple(news_ids)}'
        query = f"""
            SELECT news_id, COUNT(id) AS total_likes
            FROM insider_news_liked
            WHERE 1 = 1 {where_condition}
            GROUP BY news_id;
        """
        self._cr.execute(query)
        count_liked_data = self._cr.dictfetchall()
        return count_liked_data

    def _get_count_comment_data(self, news_ids=[]):
        where_condition = ''
        if len(news_ids) > 0:
            if len(news_ids) == 1:
                where_condition = f' AND news_id = {news_ids[0]}'
            else:
                where_condition = f' AND news_id in {tuple(news_ids)}'
        query = f"""
            SELECT news_id, COUNT(id) AS total_comments
            FROM insider_news_comment
            WHERE 1 = 1 {where_condition}
            GROUP BY news_id;
        """
        self._cr.execute(query)
        count_comment_data = self._cr.dictfetchall()
        return count_comment_data

    def _prepare_news_data(self, rec, count_liked_data, count_comment_data):
        count_liked = 0
        count_comment = 0
        for count in count_liked_data:
            if count.get('news_id', 0) == rec.id:
                count_liked = count.get('total_likes', 0)
                break
        for count in count_comment_data:
            if count.get('news_id', 0) == rec.id:
                count_comment = count.get('total_comments', 0)
                break
        return {
            'id': rec.id,
            'name': rec.name or '',
            'hot_news': rec.hot_news,
            'video_news': rec.video_news,
            'summary': rec.summary or '',
            'video_link': rec.video_link or '',
            'avatar': rec.avatar_url or '',
            'author': {
                'id': rec.create_uid.id,
                'name': rec.create_uid.name or '',
                'email': rec.create_uid.login or '',
                'avatar': rec.create_uid.get_avatar_url() or '',
            },
            'count_view': rec.get_count_view(increase=False),
            'count_liked': count_liked,
            'count_comment': count_comment,
        }

    # API trả về dữ liệu trang chủ bản tin bao gồm:
    # 4 bài viết (không phải tin nổi bật) công khai gần nhất
    # 5 tin nổi bật công khai gần nhất
    # 5 tin video công khai gần nhất
    def get_news_homepage_data(self):
        hot_news_domain = [('state', '=', 'approved'), ('status', '=', 'public'), ('hot_news', '=', True), ('video_news', '=', False)]
        video_news_domain = [('state', '=', 'approved'), ('status', '=', 'public'), ('video_news', '=', True)]
        normal_news_domain = [('state', '=', 'approved'), ('status', '=', 'public'), ('video_news', '=', False), ('hot_news', '=', False)]
        hot_news = self.search(hot_news_domain, limit=5, order='date_submit DESC')
        video_news = self.search(video_news_domain, limit=5, order='date_submit DESC')
        normal_news = self.search(normal_news_domain, limit=4, order='date_submit DESC')
        count_liked_data = self._get_count_liked_data(hot_news.ids + video_news.ids + normal_news.ids)
        count_comment_data = self._get_count_comment_data(hot_news.ids + video_news.ids + normal_news.ids)
        hot_news_data = []
        video_news_data = []
        normal_news_data = []
        for news in hot_news:
            hot_news_data.append(self._prepare_news_data(news, count_liked_data, count_comment_data))
        for news in video_news:
            video_news_data.append(self._prepare_news_data(news, count_liked_data, count_comment_data))
        for news in normal_news:
            normal_news_data.append(self._prepare_news_data(news, count_liked_data, count_comment_data))
        return {
            'hot_news': hot_news_data,
            'video_news': video_news_data,
            'normal_news': normal_news_data,
        }
