
from odoo import api, fields, models, _
from odoo.exceptions import ValidationError, MissingError


class MailMessageInherit(models.Model):

    _inherit = "mail.message"

    user_hashtag_ids = fields.Many2many('res.users', 'user_hashtag_comment', 'comment_id', 'user_id',
                                        string="Users Hashtag")

    def _get_published_model_action(self):
        published_model_action = super(MailMessageInherit, self)._get_published_model_action()
        published_model_action.extend([
            'hashtag_user_for_comment'
        ])
        return published_model_action

    def hashtag_user_for_comment(self, user_ids, request_id=None):
        """
        Payload:
        {
          "login": "sz@systemzlabs.tech",
          "id" : -- Int -- Not Null,
          "params": {
            "request_id": -- Int -- Not Null,
            "user_ids": -- Array -- Not Null
          }
        }
        """
        self.ensure_one()

        if not user_ids:
            return True
        #
        # if not self.env.user.has_group('generic_request.group_request_user'):
        #     raise PermissionError(_('You Do Not Have Permission!'))

        if self.model == 'request.request':
            request = self.env['request.request'].browse(self.res_id)
        else:
            request = self.env['request.request'].search([('id', '=', request_id)], limit=1)

        if not request.id:
            raise MissingError(_(f'Công việc với ID {request_id} không tìm thấy trong hệ thống'))

        request.check_detail_request_security()

        domain_search_user = request._prepare_domain_for_hashtag(keyword=None)
        list_user_ids = self.env['res.users'].search(domain_search_user).ids

        if self.env.uid in user_ids:
            user_ids.remove(self.env.uid)

        for user in user_ids:
            searched_user = self.env['res.users'].search([('id', '=', user)], limit=1)
            if not searched_user:
                raise ValidationError(_(f'Không tìm thấy người dùng với ID {user} trong hệ thống!'))
            if user not in list_user_ids:
                raise ValidationError(_(f'Người dùng {searched_user.name} không được phép gắn vào bình luận '
                                        f'do không nằm trong luồng xử lý công việc {request.name}!'))

        self.user_hashtag_ids = [(6, 0, user_ids)]
        #   Push Noti cho người được tag
        self.env['bas.push.noti'].action_push_noti(action_type='hashtag_user', res_id=self.id, user_ids=user_ids)

        #   Push Noti cho người liên quan đến HS/GV/DVHT
        # users = self.get_receipt_noti_hashtag_related_user()
        # self.env['bas.push.noti'].action_push_noti(action_type='hashtag_related_user', res_id=self.id, user_ids=users)

        return True

    def get_request_type_value_notify_from_message(self):
        self.ensure_one()
        request = self.env['request.request'].search([('id', '=', self.res_id)], limit=1)
        if not request:
            raise ValidationError(_('Can Not Request In System!'))
        if request.root_request_id.id != request.id:
            return '[{}]/ [{}]'.format(request.root_request_id.name, request.name)
        return '[{}]'.format(request.name)

    #   Lấy ra danh sách những người liên quan đến HS/GV/DVHT
    # def get_receipt_noti_hashtag_related_user(self):
    #     """
    #     return:
    #     """
    #     request = self.env['request.request'].search([('id', '=', self.res_id)], limit=1)
    #     if not request:
    #         raise ValidationError(_('Can Not Request In System!'))
    #     related_user_ids = self.env['res.users']
    #     related_user_ids |= request.create_uid
    #     related_user_ids |= request.user_id
    #     related_user_ids |= request.s_user_id
    #     related_user_ids |= request.created_by_id
    #
    #     related_user_ids -= self.env.user
    #     for user in self.user_hashtag_ids:
    #         related_user_ids -= user
    #
    #     return related_user_ids.ids
