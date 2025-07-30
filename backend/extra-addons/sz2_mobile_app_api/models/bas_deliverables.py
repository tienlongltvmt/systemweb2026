# -*- coding: utf-8 -*-
import uuid
from odoo import fields, models, api, _
import logging
import base64
from datetime import datetime, timedelta, timezone

_logger = logging.getLogger(__name__)

# Đã cmt init
class BasDeliverables(models.Model):
    _inherit = "bas.deliverables"

    # TODO: Deprecated - Need to remove
    # def _get_model_action_permissions(self):
    #     published_action_permissions = super(BasDeliverables, self)._get_model_action_permissions()
    #     published_action_permissions.update({
    #         'get_deliverables_info': ['sz_user_roles.res_permissions_general_general'],  # TODO: Depreated - Need to remove
    #         'create_deliverables_attachment': ['sz_user_roles.res_permissions_general_general'],  # TODO: Depreated - Need to remove
    #     })
    #     return published_action_permissions
    #
    # # Nhận file đính kèm từ app về db
    # def create_deliverables_attachment(self, deliverables_line_id, files, user):
    #     deliverables_line = self.env['bas.request.deliverables.line'].browse(deliverables_line_id)
    #     args = []
    #     attachment = False
    #     request = self.env['request.request'].sudo().search([('id', '=', deliverables_line.request_id.id),
    #                                                          '|', '|', ('created_by_id', '=', user.id),
    #                                                          ('user_id', '=', user.id), ('hr_rate_id', '=', user.id)])
    #     if not request:
    #         return_data = {
    #             'RESULT': _('ERROR'),
    #             'MESSAGE': _('Không có thông tin chi tiết công việc!'),
    #         }
    #         return return_data
    #     else:
    #         for ufile in files:
    #             attachment = self.env['ir.attachment']
    #             filename = ufile.filename
    #             try:
    #                 data = base64.encodebytes(ufile.read())
    #                 if data:
    #                     self.env['bas.token'].validate_file_extension(filename)
    #                     attachment = attachment.sudo().create({
    #                         'name': filename,
    #                         'datas': data,
    #                         'res_model': 'bas.request.deliverables.line',
    #                         'res_id': int(deliverables_line_id),
    #                         'type': 'binary'
    #                     })
    #                     attachment._post_add_create()
    #                     deliverables_line.attachment_ids = [(4, attachment.id)]
    #             except Exception as e:
    #                 args.append(e.args[0])
    #                 _logger.exception(e)
    #                 return_data = {
    #                     'RESULT': _('ERROR'),
    #                     'MESSAGE': _('Lỗi tải file lên không thành công!'),
    #                     'reason': args
    #                 }
    #                 return return_data
    #     if attachment:
    #         return_data = {
    #             'RESULT': _('SUCCESS'),
    #             'MESSAGE': _('Bạn đã tải lên file thành công!'),
    #         }
    #     else:
    #         return_data = {
    #             'RESULT': _('ERROR'),
    #             'MESSAGE': _('Lỗi tải file lên không thành công!'),
    #             'reason': args
    #         }
    #     return return_data
    #
    # # Lấy thông tin kết quả của request
    # def get_deliverables_info(self, user_id, deliverables_line_id):
    #     deliverables_line_obj = self.env['bas.request.deliverables.line'].browse(deliverables_line_id)
    #     # diff_hour = self.env['kind.line.tag.line']._get_tz_hours_diff()
    #     if not deliverables_line_obj.request_id:
    #         return_data = {
    #             'RESULT': _('ERROR'),
    #             'MESSAGE': _('Cannot get request deliverables!'),
    #         }
    #         return return_data
    #     else:
    #         request = self.env['request.request'].sudo().search([('id', '=', deliverables_line_obj.request_id.id),
    #                                                              '|', '|', ('created_by_id', '=', user_id.id),
    #                                                              ('user_id', '=', user_id.id), ('hr_rate_id', '=', user_id.id)])
    #         if not request:
    #             return_data = {
    #                 'RESULT': _('ERROR'),
    #                 'MESSAGE': _('Không có thông tin chi tiết công việc!'),
    #             }
    #             return return_data
    #     if deliverables_line_obj:
    #         list_attachment_url = []
    #         for att in deliverables_line_obj.attachment_ids:
    #             # ir_att_url = att.website_url
    #             ir_att_url = att.local_url
    #             web_base_url = self.env['ir.config_parameter'].sudo().get_param('web.base.url')
    #             attachment_url = (web_base_url or '') + (ir_att_url or '')
    #             att_val = {'fileCopyUri': attachment_url,
    #                        'name': att.name,
    #                        'type': att.mimetype,
    #                        # 'write_date': (att.write_date + timedelta(hours=diff_hour)).strftime('%Y-%m-%d %H:%M:%S') if att.write_date else ''
    #                        'uri': attachment_url
    #                        }
    #             list_attachment_url.append(att_val)
    #         res = {
    #             'name': deliverables_line_obj.name or '',
    #             'result': deliverables_line_obj.result or '',
    #             'list_attachment_url': list_attachment_url,
    #             'require_complete': deliverables_line_obj.require_complete,
    #             'completed': deliverables_line_obj.completed,
    #         }
    #         return_data = {
    #             'RESULT': _('SUCCESS'),
    #             'MESSAGE': _('Get request deliverables successfully'),
    #             'list_subtask': res
    #         }
    #     else:
    #         return_data = {
    #             'RESULT': _('ERROR'),
    #             'MESSAGE': _('Cannot get request deliverables!'),
    #         }
    #     return return_data
