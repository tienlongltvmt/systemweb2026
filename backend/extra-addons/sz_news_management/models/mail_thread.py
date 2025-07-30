import base64
import json
import logging

from odoo import _, models

_logger = logging.getLogger(__name__)


class MailThread(models.AbstractModel):
    _inherit = 'mail.thread'
    _description = 'Mail Thread Inherit'

    # Tạo ghi chú
    def create_comment_record(self, user, record, comment, file):
        author_id = user.partner_id.id
        if record:
            args = []
            record_attachment_ids = []
            attachment = False
            message = record.message_post(body=comment, author_id=author_id, message_type="comment",
                                          subtype_xmlid="mail.mt_comment")
            for ufile in file:
                try:
                    attachment_obj = self.env['ir.attachment']
                    if isinstance(ufile, list):
                        if 'base64,' in ufile[1]:
                            b64str = ufile[1].split('base64,')[1]
                        else:
                            b64str = ufile[1]
                        data = b64str.encode()
                        filename = ufile[0]
                    else:
                        data = base64.encodebytes(ufile.read())
                        filename = ufile.filename
                    already_attachment = False
                    if message:
                        already_attachment = attachment_obj.sudo().search(
                            [('name', '=', filename), ('res_id', '=', message.id), ('res_model', '=', 'mail.message')])
                    if data and not already_attachment:
                        attachment = attachment_obj.create({
                            'name': filename,
                            'datas': data,
                            'res_model': 'mail.message',
                            'res_id': int(message.id),
                            'type': 'binary',
                            'store_fname': filename,
                        })
                        record_attachment_ids.append(attachment.id)
                    if data and already_attachment:
                        already_attachment.write({
                            'name': filename,
                            'datas': data,
                            'res_model': 'mail.message',
                            'res_id': int(message.id),
                            'type': 'binary',
                            'store_fname': filename,
                        })
                        record_attachment_ids.append(already_attachment.id)
                except Exception as e:
                    args.append("File upload too large %s. Please import file less than 64Mb!" % ufile.filename)
                    _logger.exception("File upload too large %s. Please import file less than 64Mb!" % ufile.filename)
                    res = json.dumps({
                        "jsonrpc": "2.0",
                        "id": "null",
                        "result": {
                            'RESULT': _('ERROR'),
                            'MESSAGE': _('Không thể tải lên file có dung lượng trên 64mb!'),
                            'reason': args
                        }
                    })
                    return res
            if record_attachment_ids:
                attachment = self.env['ir.attachment'].browse(record_attachment_ids)
            if attachment:
                message.attachment_ids = [(6, 0, attachment.ids)]
        return_data = json.dumps({
                        "jsonrpc": "2.0",
                        "id": "null",
                        "result": {
                            'RESULT': _('SUCCESS'),
                            'MESSAGE': _('Đăng bình luận thành công!'),
                            'STATUS_CODE': '00'
                        }
                    })
        return return_data
