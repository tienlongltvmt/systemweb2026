from datetime import datetime
from odoo.exceptions import ValidationError
from odoo import models, fields, api, _, tools
from odoo.tools.misc import get_lang

import pytz


class HrEmployee(models.Model):
    _inherit = "hr.employee"

    user_session_ids = fields.One2many('user.session', 'employee')


class HrDepartment(models.Model):
    _inherit = "hr.department"

    user_session_ids = fields.One2many('user.session', 'department_id')


class UserSessionReport(models.TransientModel):
    _name = 'user.session.report'
    _description = 'User Session Report'

    user_ids = fields.Many2many('res.users', string='Users')
    department_ids = fields.Many2many('hr.department', string="Department")
    date_from = fields.Date(string="Date From")
    date_to = fields.Date(string="Date To")
    state = fields.Selection([('new', 'new'), ('done', 'done')], default='new')

    @api.constrains('date_from', 'date_to')
    def _check_date_constraint(self):
        for rec in self:
            if rec.date_from and rec.date_to and rec.date_from > rec.date_to:
                raise ValidationError(_('Date From must be less than Date To!'))

    def report_excel(self):
        return self.env.ref('ai_azure_user_tracking.user_session_report').report_action(self)


class UserSessionReportExcel(models.TransientModel):
    _name = 'report.ai_azure_user_tracking.user_session_report'
    _description = 'Report Ai Azure User Tracking User Session Report'
    _inherit = 'report.report_xlsx.abstract'

    def generate_xlsx_report(self, workbook, data, form):
        font_name = 'Calibri'
        color_title = 'dee6ef'

        title_name = workbook.add_format({
            'align': 'center',
            'font_name': font_name,
            'font_size': 12,
            'bold': 'True',
        })

        title_header = workbook.add_format({
            'align': 'left',
            'font_name': font_name,
            'font_size': 10,
        })

        title_sum = workbook.add_format({
            'align': 'center',
            'font_name': font_name,
            'font_size': 10,
            'bg_color': '#81d41a',
            'bold': 'True',
            'border': 1,
        })

        title_detail_1 = workbook.add_format({
            'align': 'left',
            'font_name': font_name,
            'font_size': 10,
            'bg_color': color_title,
            'bold': 'True',
            'border': 1,
        })

        title_detail_2 = workbook.add_format({
            'align': 'left',
            'font_name': font_name,
            'font_size': 10,
            'border': 1,
        })

        title_number_1 = workbook.add_format({
            'align': 'center',
            'font_name': font_name,
            'font_size': 10,
            'border': 1,
            'bg_color': color_title,
            'bold': 'True',
        })

        title_number_2 = workbook.add_format({
            'align': 'center',
            'font_name': font_name,
            'font_size': 10,
            'border': 1,
        })

        title_date_1 = workbook.add_format({
            'align': 'right',
            'font_name': font_name,
            'font_size': 10,
            'border': 1,
            'bg_color': color_title,
            'bold': 'True',
        })

        title_date_2 = workbook.add_format({
            'align': 'right',
            'font_name': font_name,
            'font_size': 10,
            'border': 1,
        })

        sheet = workbook.add_worksheet('Report')
        self._get_header(sheet, title_header, title_sum, title_name)
        self._get_data(sheet, form, title_header, title_detail_1, title_detail_2, title_number_1, title_number_2,
                       title_date_1, title_date_2)

        form[0].write({'state': 'done'})

        return {
            'type': 'ir.actions.act_window',
            'res_model': 'user.session.report',
            'view_mode': 'form',
            'res_id': form[0].id,
            'views': [(False, 'form')],
            'target': 'new',
        }

    def _get_header(self, sheet, title_header, title_sum, title_name):
        sheet.set_column(0, 0, 5)
        sheet.set_column(1, 2, 20)
        sheet.set_column(3, 3, 35)
        sheet.set_column(4, 4, 15)
        sheet.set_column(5, 6, 20)

        row = 3
        col = 1
        sheet.merge_range(0, 0, 0, 6, 'BÁO CÁO THỐNG KÊ ĐĂNG NHẬP', title_name)
        sheet.write(row, col, 'Người dùng', title_header)
        row += 1
        sheet.write(row, col, 'Phòng ban', title_header)
        row += 1
        sheet.write(row, col, 'Từ ngày', title_header)
        row += 1
        sheet.write(row, col, 'Đến ngày', title_header)
        row += 2
        col -= 1
        sheet.write(row, col, 'STT', title_sum)
        col += 1
        sheet.write(row, col, 'Tên người dùng', title_sum)
        col += 1
        sheet.write(row, col, 'Email', title_sum)
        col += 1
        sheet.write(row, col, 'Phòng ban', title_sum)
        col += 1
        sheet.write(row, col, 'Số lần đăng nhập', title_sum)
        col += 1
        sheet.write(row, col, 'Đăng nhập lần đầu', title_sum)
        col += 1
        sheet.write(row, col, 'Đăng nhập lần cuối', title_sum)

    def _get_data(self, sheet, form, title_header, title_detail_1, title_detail_2, title_number_1, title_number_2 ,
                  title_date_1, title_date_2):

        lang = get_lang(self.env)

        if form.department_ids:
            departments = form.department_ids
        else:
            departments = self.env['hr.department'].search(['|', ('active', '=', True), ('active', '=', False)])

        department_role_ids = self.env['res.user.department_roles'].search([('department_id', 'in', departments.ids)])
        res_users = self.env['res.users'].search([('id', 'in', department_role_ids.mapped('user_id').ids)])

        if form.user_ids:
            users = form.user_ids

        else:
            employee_ids = self.env['hr.employee'].search(['|', ('active', '=', True), ('active', '=', False)])
            users = res_users if form.department_ids else employee_ids.mapped('user_id')

        date_from = form.date_from if form.date_from else fields.Date.today().replace(year=1111)
        date_to = form.date_to if form.date_to else fields.Date.today().replace(year=9999)

        user_session_ids = self.env['user.session'].search([('user_id', 'in', users.ids),
                ('session_date', '<=', date_to), ('session_date', '>=', date_from)]).sorted(lambda x: x.date_login)

        sheet.write(3, 2, ', '.join([str(u.name) for u in form.user_ids]), title_header)
        sheet.write(4, 2, ', '.join([str(u.name) for u in form.department_ids]), title_header)
        sheet.write(5, 2, lang.get_format_datetime_for_export(date_from, type='date_format') if form.date_from else '',
                    title_header)

        sheet.write(6, 2, lang.get_format_datetime_for_export(date_to, type='date_format') if form.date_to else '',
                    title_header)

        row = 9
        stt = 1

        for rec in users:
            col = 0

            if rec.id not in user_session_ids.mapped('user_id'):
                sheet.write(row, col, stt, title_number_2)
                col += 1
                sheet.write(row, col, rec.name, title_detail_1)
                col += 1
                sheet.write(row, col, rec.work_email or '', title_detail_1)
                col += 1
                sheet.write(row, col, '', title_detail_1)
                col += 1
                sheet.write(row, col, 0, title_number_1)
                col += 1
                sheet.write(row, col, '', title_date_1)
                col += 1
                sheet.write(row, col, '', title_date_1)
                row += 1
                stt += 1
                continue

            user_session = user_session_ids.filtered(lambda x: x.user_id == rec.id)
            no_of_logins = sum((len(x) for x in user_session.filtered(lambda x: x.department_id in departments)))

            first_login = lang.get_format_datetime_for_export(user_session[0].date_login, type='datetime_format') if user_session else ''
            last_login = lang.get_format_datetime_for_export(user_session[-1].date_login, type='datetime_format') if user_session else ''

            sheet.write(row, col, stt, title_number_2)
            col += 1
            sheet.write(row, col, user_session[0].employee.name, title_detail_1)
            col += 1
            sheet.write(row, col, user_session[0].employee.user_id.login or '', title_detail_1)
            col += 1
            sheet.write(row, col, '', title_detail_1)
            col += 1
            sheet.write(row, col, no_of_logins, title_number_1)
            col += 1
            sheet.write(row, col, first_login, title_date_1)
            col += 1
            sheet.write(row, col, last_login, title_date_1)
            row += 1
            stt += 1

            for department in departments:
                if department.id not in user_session_ids.mapped('department_id').ids:
                    continue

                col = 1
                sub_session = [x for x in user_session if x.department_id == department]

                sheet.write(row, col, user_session[0].employee.name, title_detail_2)
                col += 1
                sheet.write(row, col, user_session[0].employee.user_id.login or '', title_detail_2)
                col += 1
                sheet.write(row, col, department.name or '', title_detail_2)
                col += 1
                sheet.write(row, col, len(sub_session), title_number_2)
                col += 1
                sheet.write(row, col, lang.get_format_datetime_for_export(sub_session[0].date_login, type='datetime_format')
                    if sub_session else '', title_date_2)
                col += 1
                sheet.write(row, col, lang.get_format_datetime_for_export(sub_session[-1].date_login, type='datetime_format')
                    if sub_session else '', title_date_2)
                row += 1

