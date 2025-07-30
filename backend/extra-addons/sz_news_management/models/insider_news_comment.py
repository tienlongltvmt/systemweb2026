# -*- coding: utf-8 -*-

from odoo import fields, models, api, _
import logging

_logger = logging.getLogger(__name__)

class InsiderNewsComment(models.Model):
    _name = 'insider.news.comment'
    _description = 'Insider news comment'
    _inherit = ["mail.thread", "mail.activity.mixin"]

    name = fields.Char(string='Name')
    comment_mongo_id = fields.Integer(string='Comment mongo id')
    news_id = fields.Many2one('insider.news', string='News')
    parent_id = fields.Many2one('insider.news.comment', string='Parent')
    active = fields.Boolean(default=True, help="Set active to false to hide the Account Tag without removing it.")

    # Xu ly duoc ca truong hop comment co nhieu cap
    def _get_all_genealogy_comments(self):
        if not self:
            return []
        return self.__get_all_genealogy_comments(self.env['insider.news.comment'])

    def __get_all_genealogy_comments(self, list_genealogy_parent_comments):
        list_genealogy_parent_comments |= self
        child_comments = self.search([('parent_id', 'in', self.ids)]).filtered(
            lambda comment: comment.id not in list_genealogy_parent_comments.ids)
        if child_comments:
            list_genealogy_parent_comments |= child_comments.__get_all_genealogy_comments(
                list_genealogy_parent_comments)
        return list_genealogy_parent_comments

    @api.model
    def write(self, vals):
        comment_ids = self.search([('parent_id', 'in', self.ids)])
        for record in self:
            if 'active' in vals:
                record.message_post(
                    body="Active changed from {} to {}".format(record.active, vals['active'])
                )
                child_ids = comment_ids.filtered(lambda comment: comment.parent_id.id == record.id)
                if record.comment_mongo_id and vals['active'] is False:
                    self.env['insider.news.comment.v2'].with_context(
                        from_insider_news_comment_write=True).delete_comment_new(record.comment_mongo_id)
                    _logger.info("Đã ẩn comment có ID=%s trong MongoDB", record.comment_mongo_id)
                    if child_ids:
                        child_ids.write({'active': False})
                elif record.comment_mongo_id and vals['active'] is True:
                    self.env['insider.news.comment.v2'].active_comment_new(record.comment_mongo_id)
                    _logger.info("Đã hiển comment có ID=%s trong MongoDB", record.comment_mongo_id)
                    if child_ids:
                        child_ids.write({'active': True})
        return super(InsiderNewsComment, self).write(vals)

    def _insider_news_comment_sync(self):
        """Đồng bộ comment từ MongoDB vào Odoo
        Được gọi từ cron job mỗi ngày
        """
        _logger.info('Bắt đầu đồng bộ comment từ MongoDB vào Odoo')
        try:
            news_ids = self._get_news_ids_with_comments()
            batch_size = 10
            for i in range(0, len(news_ids), batch_size):
                batch = news_ids[i:i+batch_size]
                self.with_delay(priority=10).sync_comments_for_news_batch(batch)

            _logger.info('Đã lên lịch đồng bộ comment cho %s bài viết', len(news_ids))
        except Exception as e:
            _logger.error("Đồng bộ comment từ MongoDB vào Odoo bi loi: %s", e)
        return True
        
    def _get_news_ids_with_comments(self):
        """Lấy danh sách ID của các bài viết có comment trong MongoDB"""
        comment_mongo_connector = self.env['mongodb.connector'].search([('code', '=', 'insider_news_comment')])
        pipeline = [
            {'$group': {'_id': '$news_id'}}
        ]
        result = comment_mongo_connector.mongo_aggregation(pipeline)
        return [item['_id'] for item in result]

    def sync_comments_for_news_batch(self, news_ids):
        """Đồng bộ comment cho một batch các bài viết
        :param news_ids: Danh sách ID của các bài viết cần đồng bộ comment
        """
        _logger.info('Đồng bộ comment cho batch bài viết: %s', news_ids)
        for news_id in news_ids:
            self.with_delay(priority=20, channel='root').sync_comments_for_news(news_id)
        return True

    def sync_comments_for_news(self, news_id):
        """Đồng bộ tất cả comment cho một bài viết
        :param news_id: ID của bài viết cần đồng bộ comment
        """
        _logger.info('Đồng bộ comment cho bài viết ID: %s', news_id)
        news = self.env['insider.news'].browse(news_id)
        if not news.exists():
            _logger.warning('Bài viết ID %s không tồn tại', news_id)
            return False

        comment_mongo_connector = self.env['mongodb.connector'].search([('code', '=', 'insider_news_comment')])
        comments = comment_mongo_connector.mongo_find(query={"news_id": news_id})
        for comment in comments:
            self._sync_comment(comment)
        return True
    
    def _sync_comment(self, comment):
        """Đồng bộ một comment và các reply của nó
        :param comment: Dữ liệu comment từ MongoDB
        """
        comment_mongo_id = comment['_id']
        existing_comment = self.search([('comment_mongo_id', '=', comment_mongo_id)], limit=1)
        
        comment_v2 = self.env['insider.news.comment.v2']
        if not existing_comment:
            comment_v2.create_insider_news_comment_record(
                comment_mongo_id=comment_mongo_id,
                name=comment['name'],
                news_id=comment['news_id']
            )
            _logger.info('Đã tạo bản ghi InsiderNewsComment mới cho comment_mongo_id %s', comment_mongo_id)

        # Đồng bộ các reply
        if 'replies' in comment and comment['replies']:
            parent_comment = self.search([('comment_mongo_id', '=', comment_mongo_id)], limit=1)
            if parent_comment:
                for reply in comment['replies']:
                    self._sync_reply(reply, parent_comment)
                
        return True
    
    def _sync_reply(self, reply, parent_comment):
        """Đồng bộ một reply
        :param reply: Dữ liệu reply từ MongoDB
        :param parent_comment: Bản ghi comment cha trong Odoo
        """
        reply_mongo_id = reply['_id']
        existing_reply = self.search([('comment_mongo_id', '=', reply_mongo_id)], limit=1)
        
        comment_v2 = self.env['insider.news.comment.v2']
        
        if not existing_reply:
            comment_v2.create_insider_news_comment_record(
                comment_mongo_id=reply_mongo_id,
                name=reply['name'],
                news_id=parent_comment.news_id.id,
                parent_id=parent_comment.id
            )
        return True
