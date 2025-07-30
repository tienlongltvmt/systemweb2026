
from odoo import api, fields, models, _
from odoo.exceptions import ValidationError, MissingError


class MailMessageInherit(models.Model):

    _inherit = "mail.message"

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
    #     related_user_ids |= request.follower_ids
    #     if request.id != request.root_request_id.id:
    #         related_user_ids |= request.root_request_id.follower_ids
    #
    #     related_user_ids -= self.env.user
    #     for user in self.user_hashtag_ids:
    #         related_user_ids -= user
    #
    #     return related_user_ids.ids
