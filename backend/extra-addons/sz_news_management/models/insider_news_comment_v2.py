# -*- coding: utf-8 -*-

from datetime import datetime
import logging

from odoo import models, _
from odoo.exceptions import ValidationError

_logger = logging.getLogger(__name__)


class InsiderNewsCommentV2(models.AbstractModel):
    _name = 'insider.news.comment.v2'
    _description = 'Insider news comment using mongo database'

    # Create comment v2 use mongodb
    def create_comment_news(self, id, data):
        insider_new = self.env['insider.news'].search([('id', '=', id)])
        if not insider_new:
            raise ValidationError(_("Không tồn tại tin tức có id " + str(id) + '!'))
        if insider_new.state != 'approved':
            raise ValidationError(_("Bài đăng %s không thuộc trạng thái được tạo bình luận!" % str(insider_new.code)))
        parent_id = data.get('parent_id', False)
        name = data.get('name', False)
        if not name:
            raise ValidationError(_('Vui lòng nhập bình luận!'))

        if not parent_id:
            new_cmt = self.__create_original_comment(name=name, news_id=id)
            self.create_insider_news_comment_record(new_cmt['_id'], name, id)
        else:
            new_cmt = self.__create_child_comment(name=name, news_id=id, parent_id=parent_id)
            parent_comment = self.env['insider.news.comment'].search([('comment_mongo_id', '=', parent_id)], limit=1)
            self.create_insider_news_comment_record(new_cmt['_id'], name, id, parent_comment.id if parent_comment else None)

        return new_cmt['_id']

    def __create_original_comment(self, name, news_id):
        data = self.__formatted_comment_create(name, news_id)
        comment_mongo_connector = self.__get_comment_mongo_connector()
        record = comment_mongo_connector.mongo_insert(data)
        data.update({'_id': str(record.inserted_id)})
        return data

    def __create_child_comment(self, name, news_id, parent_id):
        data = self.__formatted_comment_create(name, news_id)
        self.__insert_replies(parent_id, data)
        return data

    def __insert_replies(self, parent_id, reply_comment_data) -> None:
        comment_mongo_connector = self.__get_comment_mongo_connector()
        comment_mongo_connector.mongo_update_one(
            {"_id": parent_id},
            {'$push':
                {
                    "replies": reply_comment_data
                }
            }
        )

    def __get_comment_mongo_connector(self):
        return self.env['mongodb.connector'].search([('code', '=', 'insider_news_comment')])

    def __formatted_comment_create(self, name, news_id) -> dict:
        to_day = datetime.now()
        user_id = self.env.user.id
        return {
            '_id': self.__get_next_comment_sequence_value(),
            'news_id': news_id,
            'name': name,
            'date_create': to_day.strftime('%Y-%m-%d %H:%M:%S'),
            'active': True,
            'user_id': user_id,
            'replies': []
        }

    def __get_next_comment_sequence_value(self):
        counters_mongo_connector = self.env['mongodb.connector'].search([('code', '=', 'counters')])
        return counters_mongo_connector.get_next_sequence_value('insider_news_comment')

    # API get list comment use mongodb
    def get_data_news_comment(self, id, page=1, limit=5):
        datas = []
        comment_mongo_connector = self.__get_comment_mongo_connector()
        limit = limit or self.env['config.insider.news'].search([], limit=1).count_comment or limit
        offset = limit * (page - 1)

        query = {"news_id": id, "active": True}
        comments = comment_mongo_connector.mongo_find(query=query, order={'date_create': -1}, limit=limit, page=page)
        total_record = comment_mongo_connector.mongo_count(query=query, skip=offset)
        last_page = total_record <= offset + limit

        for cmt in comments:
            format_comment_data = self.__format_comment_data(cmt)
            count_childs = self.__count_active_child(cmt)
            format_comment_data['count_childs'] = count_childs
            datas.append(format_comment_data)

        return {
            'records': datas,
            'total_record': total_record,
            'last_page': last_page,
        }

    def __count_active_child(self, comment):
        if "replies" not in comment:
            return 0
        active_replies = [reply for reply in comment['replies'] if reply['active']]
        return len(active_replies)

    # API get list child comment use mongodb
    def get_childs_comment(self, insider_news_id, cmt_id, page=1, limit=5):
        datas = []

        query = {'news_id': insider_news_id, '_id': cmt_id, 'active': True}
        childs_comment = self.__get_childs_comment(query, limit, page)
        total_record = self.__get_count_childs_comment(query)

        offset = limit * (page - 1)
        last_page = total_record <= offset + limit
        for cmt in childs_comment:
            format_comment_data = self.__format_comment_data(cmt)
            datas.append(format_comment_data)

        return {
            'records': datas,
            'total_record': total_record,
            'last_page': last_page,
        }

    def __get_childs_comment(self, query, limit, page):
        comment_mongo_connector = self.__get_comment_mongo_connector()
        offset = limit * (page - 1)
        pipeline = [
            {'$match': query},
            {'$unwind': "$replies"},
            {'$match': {'replies.active': True}},
            {'$sort': {"replies.date_create": -1}},
            {'$limit': offset + limit},
            {'$skip': offset},
            {"$group": {"_id": "$_id", "replies": {"$push": "$replies"}}}
        ]
        data = comment_mongo_connector.mongo_aggregation(pipeline)
        return data[0]['replies'] if data else []

    def __get_count_childs_comment(self, query):
        comment_mongo_connector = self.__get_comment_mongo_connector()
        pipeline_count = [
            {'$match': query},
            {'$unwind': "$replies"},
            {'$match': {'replies.active': True}},
            {'$count': 'total'}
        ]
        data_total = comment_mongo_connector.mongo_aggregation(pipeline_count)
        return data_total[0]['total'] if data_total else 0

    def get_parent_comments_data(self, news_id, count):
        comment_mongo_connector = self.__get_comment_mongo_connector()
        comments = comment_mongo_connector.mongo_find(query={"news_id": news_id, "active": True},
                                                      order={'date_create': -1},
                                                      limit=count)
        comments_data = []
        for cmt in comments:
            formated_comment_data = self.__format_comment_data(cmt)
            count_childs = self.__count_active_child(cmt)
            formated_comment_data['count_childs'] = count_childs
            comments_data.append(formated_comment_data)
        return comments_data

    def __format_comment_data(self, comment):
        create_uid = self.env['res.users'].sudo().search([('id', '=', comment['user_id'])])
        department = create_uid.department_id
        formated_comment_data = {
            'id': comment['_id'],
            'name': comment['name'],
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
            'create_date': comment['date_create']
        }
        return formated_comment_data

    # Count all comment of insider_new use mongodb
    def get_count_comment(self, insider_news_id):
        comment_mongo_connector = self.__get_comment_mongo_connector()
        query = {'news_id': insider_news_id, 'active': True}
        count_comment_parents = comment_mongo_connector.mongo_count(query=query)
        pipeline_count_childs = [
            {'$match': query},
            {'$unwind': "$replies"},
            {'$match': {'replies.active': True}},
            {'$count': 'total'}
        ]
        data_comment_count_childs = comment_mongo_connector.mongo_aggregation(pipeline_count_childs)
        count_comment_childs = data_comment_count_childs[0]['total'] if data_comment_count_childs else 0
        return count_comment_parents + count_comment_childs

    # API delete comment
    def delete_comment_new(self, id):
        if not self.__has_delete_comment_permission():
            raise ValidationError('Bạn không có quyền thực hiện thao tác này!')

        if not self.__is_invalid_id(id):
            raise ValidationError('Params invalid!')

        result_inactive_parent = self.__inactive_parent_comment(id)
        if not result_inactive_parent:
            # Not fount parent comment match id, so find and inactive in replies
            self.__inactive_child_comment(id)

        if not self.env.context.get('from_insider_news_comment_write', False):
            comment_record = self.env['insider.news.comment'].search([('comment_mongo_id', '=', id)], limit=1)
            if comment_record:
                comment_record.write({'active': False})
        return True
        
    def active_comment_new(self, id):
        """
        Khôi phục comment và các child comment của nó trong MongoDB
        
        :param id: ID của comment cần khôi phục
        :return: True nếu thành công
        """
        if not self.__is_invalid_id(id):
            raise ValidationError('Params invalid!')

        result_active_parent = self.__active_parent_comment(id)
        if not result_active_parent:
            self.__active_child_comment(id)

        return True

    def __inactive_parent_comment(self, id) -> bool:
        comment_mongo_connector = self.__get_comment_mongo_connector()
        result = comment_mongo_connector.mongo_update_one(
            query={"_id": id},
            data={'$set':
                {
                    "active": False,
                    "replies.$[element].active": False
                }
            },
            array_filters=[{'element.active': True}]
        )

        return result.matched_count > 0

    def __inactive_child_comment(self, id):
        comment_mongo_connector = self.__get_comment_mongo_connector()
        result_update = comment_mongo_connector.mongo_update_one(
            query={"replies._id": id},
            data={'$set': {"replies.$[element].active": False}},
            array_filters=[{'element._id': id}]
        )
        return result_update
        
    def __active_parent_comment(self, id) -> bool:
        """
        Khôi phục comment cha và tất cả các reply của nó trong MongoDB
        
        :param id: ID của comment cần khôi phục
        :return: True nếu tìm thấy và khôi phục thành công, False nếu không tìm thấy
        """
        comment_mongo_connector = self.__get_comment_mongo_connector()
        result = comment_mongo_connector.mongo_update_one(
            query={"_id": id},
            data={'$set':
                {
                    "active": True,
                    "replies.$[element].active": True
                }
            },
            array_filters=[{'element._id': {'$exists': True}}]
        )

        return result.matched_count > 0
        
    def __active_child_comment(self, id) -> bool:
        """
        Khôi phục comment con trong mảng replies của comment cha
        
        :param id: ID của comment con cần khôi phục
        :return: True nếu tìm thấy và khôi phục thành công, False nếu không tìm thấy
        """
        comment_mongo_connector = self.__get_comment_mongo_connector()
        result = comment_mongo_connector.mongo_update_one(
            query={"replies._id": id},
            data={'$set':
                {
                    "replies.$[element].active": True
                }
            },
            array_filters=[{'element._id': id}]
        )

        return result.matched_count > 0

    def __has_delete_comment_permission(self):
        return self.env.user.has_permission('sz_news_management.res_permissions_delete_comment')

    def __is_invalid_id(self, id):
        return isinstance(id, int) and id > 0

    def migrate_old_comments(self):
        comment_mongo_connector = self.__get_comment_mongo_connector()
        migrated_ids = self.__get_migrated_ids()
        _logger.info('migrate_old_comments migrated_ids %s!' % migrated_ids)
        old_comments = self.env['insider.news.comment'].search([])
        old_root_comments_need_migrate = old_comments.filtered(lambda c: not c.parent_id and c.id not in migrated_ids)
        for old_root_comment in old_root_comments_need_migrate:
            _logger.info('migrate_old_comments begin migrate comment id [%s]...' % str(old_root_comment.id))
            data = self.__convert_comment_create(old_root_comment)

            replies = []
            child_comments = old_comments.filtered(lambda c: c.parent_id.id == old_root_comment.id)
            for child_comment in child_comments:
                replies.append(self.__convert_comment_create(child_comment))
            _logger.info(
                'migrate_old_comments comment id [%s] has %s replies!' % (str(old_root_comment.id), len(replies)))
            data['replies'] = replies
            comment_mongo_connector.mongo_insert(data)
            _logger.info('migrate_old_comments migrate comment id [%s] success!' % str(old_root_comment.id))

    def __get_migrated_ids(self) -> list:
        comment_mongo_connector = self.__get_comment_mongo_connector()
        migrated_records = comment_mongo_connector.mongo_find(
            {'postgres_id': {'$gte': 0}}
        )
        return [migrated_record['postgres_id'] for migrated_record in migrated_records]

    def __convert_comment_create(self, old_comment):
        return {
            '_id': self.__get_next_comment_sequence_value(),
            'news_id': old_comment.news_id.id,
            'name': old_comment.name,
            'date_create': old_comment.create_date.strftime('%Y-%m-%d %H:%M:%S'),
            'active': True,
            'user_id': old_comment.create_uid.id,
            'postgres_id': old_comment.id,
            'replies': []
        }
        
    def create_insider_news_comment_record(self, comment_mongo_id, name, news_id, parent_id=None):
        """
        Tạo bản ghi trung gian trong InsiderNewsComment để theo dõi comment trên MongoDB
        
        :param comment_mongo_id: ID của comment trên MongoDB
        :param name: Nội dung comment
        :param news_id: ID của bài viết
        :param parent_id: ID của comment cha (nếu là reply)
        :return: Bản ghi InsiderNewsComment đã tạo
        """
        vals = {
            'comment_mongo_id': comment_mongo_id,
            'name': name,
            'news_id': news_id,
            'active': True
        }
        
        if parent_id:
            vals['parent_id'] = parent_id
            
        return self.env['insider.news.comment'].create(vals)

    # Count all parent comment of insider_new use mongodb
    def get_count_comment_parent(self, insider_news_id):
        comment_mongo_connector = self.__get_comment_mongo_connector()
        query = {'news_id': insider_news_id, 'active': True}
        count_comment_parents = comment_mongo_connector.mongo_count(query=query)
        return count_comment_parents