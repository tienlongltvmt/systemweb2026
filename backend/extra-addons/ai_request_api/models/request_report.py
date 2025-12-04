# Created by trananhdung on 22/04/2022
# -*- coding: utf-8 -*-

from odoo import models, fields, _
from odoo.tools.misc import formatLang
from odoo.tools.mail import is_html_empty
import qrcode
from io import BytesIO
import base64
from collections import OrderedDict

class RequestReport(models.AbstractModel):
    _name = 'request.report'
    _description = _('Basic Report for Request')

    def _get_report_base_filename(self):
        """

        @return:
        """
        self.ensure_one()
        return '%s_%s' % (self.name, self.name_request)

    def get_company_logo(self):
        """

        @return:
        """
        return self.sudo().env['ir.config_parameter'].get_param('web.base.url') \
               + f'/web/binary/company_logo?company={self.env.user.company_id.id}'

    def is_approved(self):
        """
        Checking for all last request in wkf is closed
        @return:
        """
        last_approval_request = self.get_last_approval_request()
        if last_approval_request.status == 'closed':
            return True

        return all([r.closed or r.bypass_rejection for r in self._get_leafs().filtered(
            lambda x: x.wkf_request and not x.next_request_ids.ids and not x._is_additional_request())]
        )

    def get_approved_icon(self):
        """

        @return:
        """
        return self.sudo().env['ir.config_parameter'].get_param('web.base.url') \
               + '/ai_request_api/static/images/logo_approved.png'

    def get_vietnam_today_string(self):
        """

        @return:
        """
        today = fields.Date.context_today(self)
        return f'Ngày {today.day:02} tháng {today.month:02} năm {today.year:04}'

    def get_vietnam_date_string(self, date=None, time=None):
        """

        @param date: date()
        @param time: datetime()
        @return:
        """
        if not date and not time:
            return 'N/A'
        if time is not None:
            date = fields.Date.context_today(self, time)
        return f'Ngày {date.day:02} tháng {date.month:02} năm {date.year:04}'

    def check_is_html_empty(self, text):
        """
        
        @param text: string
        @return: 
        """
        return is_html_empty(text)

    def get_report_step_info(self):
        """
        TODO:
        @return:
        """
        # sub_tasks, additional_tasks = self._build_subtasks_group_info(self, 4)
        # request_model = self.env['request.request']
        # sub_requests = self.env['request.request']
        #
        # for department in sub_tasks:
        #     for rec in department.get('subtask', []):
        #         sub_requests |= request_model.browse(rec.get('id', []))
        #
        # for rec in additional_tasks:
        #     sub_requests |= request_model.browse(rec.get('id', []))

        list_requests = self._get_leafs().sorted(lambda x: x.bas_from_date)
        return list_requests

    def get_attribute_document_value(self):
        """

        @return:
        """
        domain = [('code', '=', '01')]
        attribute = self.env['bas.attribute'].search(domain, limit=1)

        att_record = self.attribute_ids.filtered(lambda rec: rec.code == attribute.code)
        if not att_record:
            return ''

        attr_lines = att_record.line_ids.mapped('attribute_value_id').ids
        attr_value = self.attribute_value_ids.filtered(lambda rec: rec.id in attr_lines)

        result = ', '.join(attr_value.mapped('name'))
        return result

    def get_fund_report_summary(self):
        default_currency = self.env.ref('base.VND')
        data = self.get_fund_info()
        total_fund_include = data['total_fund_include']
        total_fund_exclude = data['total_fund_exclude']
        total_fund = data['total_fund']
        total_fund_advance = data['total_fund_advance']
        related_fund_approved = data['related_fund_approved'] if 'related_fund_approved' in data else 0
        different_fund_amt = data['different_fund_amt'] if 'different_fund_amt' in data else 0
        return {
            'total_fund_include': formatLang(self.env, total_fund_include, monetary=True, currency_obj=default_currency),
            'total_fund_exclude': formatLang(self.env, total_fund_exclude, monetary=True, currency_obj=default_currency),
            'total_fund': formatLang(self.env, total_fund, monetary=True, currency_obj=default_currency),
            'total_fund_advance': formatLang(self.env, total_fund_advance, monetary=True, currency_obj=default_currency),
            'related_fund_approved': formatLang(self.env, related_fund_approved, monetary=True, currency_obj=default_currency),
            'different_fund_amt': formatLang(self.env, different_fund_amt, monetary=True, currency_obj=default_currency)
        }

        # """
        #
        # @return:
        # """
        # default_currency = self.env.ref('base.VND')
        # total_fund_excluded = 0
        # total_fund_include = 0
        # total_advance = 0
        # total_accurately_approved_budget = 0
        # total_budget_difference = 0
        # for line in self.related_fund_id.line_ids.filtered(lambda l: l.state != 'cancel'):
        #     if line.type == 'advance':
        #         total_advance += line.amount
        #     elif line.excluded:
        #         total_fund_excluded += line.amount
        #         total_accurately_approved_budget += line.amount
        #     elif line.type == 'fund':
        #         total_fund_include += line.amount
        #         total_accurately_approved_budget += line.amount
        # total_fund = total_fund_excluded + total_fund_include

    def get_qr_code(self):
        """Generate QR code from configurable URL."""
        params = self.env['ir.config_parameter'].sudo()

        # Get URL from config, fallback to URL template
        url = params.get_param('ai_request_api.qr_code_base_url') or \
              'https://myewg.eurowindow-holding.com/'

        # Generate QR
        qr = qrcode.QRCode(version=1, box_size=5, border=2)
        qr.add_data(url)
        qr.make(fit=True)
        img = qr.make_image(fill='black', back_color='white')

        # Convert to base64
        buffered = BytesIO()
        img.save(buffered, format="PNG")
        img_str = base64.b64encode(buffered.getvalue()).decode('utf-8')

        return img_str

    def get_report_step_info_grouped(self):
        """ Trả về danh sách grouped theo assign_department, giữ thứ tự từ get_report_step_info(). """
        steps = self.get_report_step_info()
        last_subrequest = self.get_last_approval_request()  # Giả sử last_subrequest là last approval, dựa trên code XML
        filtered_steps = (steps - last_subrequest).filtered(lambda s: not s.is_protected_action_reason())

        groups = OrderedDict()
        for step in filtered_steps:
            dept = step.assign_department
            if dept not in groups:
                groups[dept] = []
            groups[dept].append(step)

        # Trả về list of tuples: [(dept, [steps]), ...]
        return list(groups.items())