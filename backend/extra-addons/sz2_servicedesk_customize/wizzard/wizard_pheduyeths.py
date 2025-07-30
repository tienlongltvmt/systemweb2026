# -*- coding: utf-8 -*-

from odoo import models, fields, api, _
from odoo.exceptions import ValidationError
from io import BytesIO
import base64
import pathlib
from docxtpl import DocxTemplate
from datetime import datetime
import locale
from odoo import tools
from datetime import datetime, timedelta


class WizardPheDuyet(models.TransientModel):
    _name = 'wizard.pheduyet'
    _description = 'Wizard Pheduyet'

    data = fields.Binary(string="Data")
    file_name = fields.Char(string="File Name")

    def get_data(self, request_id):
        def add_dot_to_string(string=''):
            # add dot to string at every 3th position from right:
            # for example with input:'123456789' => output:'123.456.789'
            lang = self.env.user.lang
            separator = '.'
            if lang:
                lang_obj = self.env['res.lang'].sudo().search([('code', '=', lang)])
                if lang_obj:
                    separator = lang_obj.thousands_sep
            if len(string) < 4:
                return string
            else:
                output = ''
                length = len(string)
                i = 0
                j = length % 3
                if j == 0:
                    j = 3
                while j < length:
                    output = output + string[i:j] + separator
                    i = j
                    j = j + 3
                output += string[j - 3:]
                return output

        def thousand_separate(number=0.0):
            lang = self.env.user.lang
            separator = ','
            if lang:
                lang_obj = self.env['res.lang'].sudo().search([('code', '=', lang)])
                if lang_obj:
                    separator = lang_obj.decimal_point
            if number < 0:
                sign = '-'
            else:
                sign = ''
            # convert float to string, for example: input float: 12300000.12 => output str: '12.300.000,12'
            string = str(abs(number)).replace('.', separator)
            index = string.rfind(',')
            return sign + add_dot_to_string(string[0:index]) + string[index:]

        diff_hour = self.env['kind.line.tag.line']._get_tz_hours_diff()
        request = self.env['request.request'].browse(request_id)
        if request:
            doc_stream = BytesIO()
            template_name = 'CMS_Phiếu phê duyệt hồ sơ-converted.docx'
            template_file = pathlib.Path(__file__).parent.parent.joinpath('static', 'src', 'doc', template_name)
            try:
                document = DocxTemplate(template_file)
            except FileNotFoundError:
                raise ValidationError(_("Error: Could not find template {}").format(template_name))

            context = dict()

            context['mahs'] = request.name or ''
            context['tenhs'] = request.name_request or ''
            context['dvtrinh'] = request.assign_department.name or ''
            context['loaihs'] = request.category_id.name or ''
            context['duan'] = request.project_management_id.name or ''
            context['tinhtrang'] = (request.stage_id.name or '').upper()
            if request.approved_date:
                approved_date = (request.approved_date + timedelta(hours=diff_hour)).strftime('%d/%m/%Y %H:%M')
            else:
                approved_date = ''
            context['ngayduyet'] = approved_date

            if request.date_created:
                date_created = request.date_created.strftime('%d/%m/%Y %H:%M')
            else:
                date_created = ''
            context['ngaytao'] = date_created
            context['char'] = (request.created_by_id.name or '') + ' ' + '(' + (request.author_department_id.name or '') + ')'
            context['noidung'] = tools.html2plaintext(request.request_text)

            # {%tr for line in lines %}
            # {{ line.product }}

            if request.attachment_ids:
                context['lines'] = list()
                for r in request.attachment_ids:
                    line_val = dict()
                    line_val['name'] = r.name
                    line_val['size'] = tools.float_round((r.file_size or 0) / 1024, precision_digits=2)
                    line_val['date'] = (r.write_date + timedelta(hours=diff_hour)).strftime('%d-%m-%Y')
                    line_val['time'] = (r.write_date + timedelta(hours=diff_hour)).strftime('%H:%M:%S')
                    line_val['nguoigui'] = r.sudo().write_uid.login or ''
                    context['lines'].append(line_val)

            stage_id_field_id = self.env['ir.model.fields'].sudo().search(
                [('name', '=', 'stage_id'), ('model', '=', 'request.request'), ('relation', '=', 'request.stage')], limit=1)
            if stage_id_field_id:
                tracking_value_ids = request.message_ids.sudo().mapped('tracking_value_ids').filtered(lambda l: l.field == stage_id_field_id).sorted('id')
                context['lines1'] = [
                    {
                        'noidung': 'Lưu hồ sơ từ {stage} => {stage}'.format(stage=request.type_id.start_stage_id.name or ''),
                        'nguoixuly': request.created_by_id.name or '',
                        'date': (request.date_created + timedelta(hours=diff_hour)).strftime('%d-%m-%Y') + ' ' + (
                                request.date_created + timedelta(hours=diff_hour)).strftime('%H:%M:%S')
                     }
                ]
                for r in tracking_value_ids:
                    line_val = dict()
                    line_val['noidung'] = 'Lưu hồ sơ từ {old} => {new}'.format(old=r.old_value_char or '', new=r.new_value_char or '')
                    line_val['nguoixuly'] = (r.sudo().write_uid.name or '')
                    line_val['date'] = (r.write_date + timedelta(hours=diff_hour)).strftime('%d-%m-%Y') + ' ' + (
                                r.write_date + timedelta(hours=diff_hour)).strftime('%H:%M:%S')
                    context['lines1'].append(line_val)

            document.render(context)
            document.save(doc_stream)
            doc_bytes = doc_stream.getvalue()
            data = base64.encodebytes(doc_bytes)
            return data
