# -*- coding: utf-8 -*-

from odoo import fields, models, api, _, tools, http, addons
import json
from odoo.http import request, Response
import logging
import base64
from odoo.exceptions import ValidationError

UploadAttachmentFile = getattr(addons, 'sz2_mobile_app_api').controllers.upload_attachment_api.UploadAttachmentFile

_logger = logging.getLogger(__name__)


class UploadAttachmentFileInherit(UploadAttachmentFile):
    # Upload file đính kèm cho hồ sơ
    @http.route(['/api/v1/upload_attachment_file'], auth='public', type='http', save_session=False, methods=['POST'],
                csrf=False)
    def get_attachment_file(self, **data):
        res = {}
        args = []
        json_value = request.httprequest
        header_token = request.httprequest.headers.get('authorization')
        return_data = {}
        a = {}
        try:
            token = header_token.replace('Bearer ', '')
            request_id = int(json_value.values.get('request_id'))
            file_upload = json_value.files.getlist('file')
            request_action = json_value.values.get('request_action', None)
            _logger.info('>>>> File upload %s' % file_upload)
            user = request.env['bas.token'].check_token(token)
            request.env.user = user
            request.env.uid = user.id
            if not user.has_permission('sz2_servicedesk_customize.res_permissions_request_general'):
                return {
                    'RESULT': 'ERROR',
                    'MESSAGE': 'Bạn không có quyền thực hiện hành động này: sz2_servicedesk_customize.res_permissions_request_general!',
                    "STATUS_CODE": "04"
                }
            request_obj = request.env['request.request'].search([('id', '=', request_id)])
            if not request_obj:
                res = json.dumps({
                    "jsonrpc": "2.0",
                    "id": "null",
                    "result": {
                        'RESULT': 'ERROR',
                        'MESSAGE': 'Không tìm thấy thông tin yêu cầu!'
                    }
                })
                return res

            # thấy task là được down ( đã phân quyền chặn hiển thị nút)
            request_obj.check_detail_request_security()
            # request_obj._check_request_security(['add_file_attachments'])

            attachment_ids = []
            list_attachment_name = []
            attachment = False
            # if not file_upload:
            #     request_obj.sudo().attachment_ids = [(5,)]
            #     a.update({'replace_file': 1})
            invalid_files = []
            for ufile in file_upload:
                file_content = ufile.read()
                filename = ufile.filename

                #   Old Way To Check Security File By Python-Magic Library
                # if not request.env['ir.attachment'].is_valid_file(file_content):
                #     _logger.error('>>> File %s is not valid!' % filename)
                #     invalid_files.append(filename)
                #     continue

                #   New Way To Check Security File By File Name
                valid_file = request.env['bas.token'].validate_file_extension_return_boolean(filename)
                if not valid_file:
                    _logger.error('>>> File %s is not valid!' % filename)
                    invalid_files.append(filename)
                    continue
                list_attachment_name.append(filename)

                _logger.info('>>> To save %s' % ufile)
                try:
                    data = base64.encodebytes(file_content)
                    _logger.info('>>> Uploaded file data: %s' % data[:32])
                    if not data:
                        pass
                    else:
                        if data:
                            attachment = request_obj.create_attachment_request(filename, data, request_action)
                            attachment_ids.extend(attachment.ids)
                            a.update({'log_1': 'upload file vào BE'})
                except ValidationError as e:
                    # args.append("File upload too large %s. Please import file less than 64Mb!" % ufile.filename)
                    args.append(e.args[0])
                    _logger.exception(e)
                    res = json.dumps({
                        "jsonrpc": "2.0",
                        "id": "null",
                        "result": {
                            'RESULT': _('ERROR'),
                            'MESSAGE': _('Lỗi tải file lên không thành công!'),
                            'reason': e
                        }
                    })
                    return res

            if invalid_files:
                return_data.update({
                    'RESULT': _('ERROR'),
                    'MESSAGE': _('Định dạng files upload không hợp lệ: %s' % ', '.join(invalid_files))
                })

            elif attachment_ids:
                request_obj.attachment_ids = [(4, aid) for aid in attachment_ids]
                return_data.update({
                    'RESULT': _('SUCCESS'),
                    'MESSAGE': _('Bạn đã tải lên file thành công!')
                })
                a.update({'log_2': 'hoàn thành'})

                log = "Bổ sung file đính kèm: " + ', '.join([str(name) for name in list_attachment_name]) + "."

                if request_obj.status == 'doing':
                    request_obj._save_history('action_upload_file_attachment', log)
            else:
                return_data.update({
                    'RESULT': _('ERROR'),
                    'MESSAGE': _('Không tải được file lên!')
                })
                a.update({'log_3': 'Lỗi upload k có file'})
            a.update({'kq_id_file_upload': attachment_ids})
        except ValidationError as e:
            args.append(e.args[0])
            res = json.dumps({
                "jsonrpc": "2.0",
                "id": "null",
                "result": {
                    'RESULT': 'ERROR',
                    'MESSAGE': 'Can not get file data!',
                    'reason': e
                }
            })
            return res

        return json.dumps({
            "jsonrpc": "2.0",
            "id": "null",
            "result": return_data,
            "log": a,
        })
    #
    # # Upload file đính kèm cho danh mục kết quả
    # @http.route(['/api/v1/upload_attachment_file_deliverables'], auth='public', type='http', save_session=False,
    #             methods=['POST'], csrf=False)
    # def get_attachment_file_deliverables(self, **data):
    #     res = {}
    #     json_value = request.httprequest
    #     header_token = request.httprequest.headers.get('authorization')
    #     args = []
    #     try:
    #         token = header_token.replace('Bearer ', '')
    #         deliverables_line_id = int(json_value.values.get('deliverables_id'))
    #         file = json_value.files.getlist('file')
    #         user = request.env['bas.token'].check_token(token)
    #     except ValidationError as e:
    #         args.append(e.args[0])
    #         res = json.dumps({
    #             "jsonrpc": "2.0",
    #             "id": "null",
    #             "result": {
    #                 'RESULT': 'ERROR',
    #                 'MESSAGE': 'Can not get file data!',
    #                 'reason': e
    #             }
    #         })
    #         return res
    #
    #     return_data = request.env['bas.deliverables'].sudo().create_deliverables_attachment(deliverables_line_id, file,
    #                                                                                         user)
    #
    #     return json.dumps({
    #         "jsonrpc": "2.0",
    #         "id": "null",
    #         "result": return_data
    #     })
