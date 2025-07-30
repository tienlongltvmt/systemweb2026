from odoo import models, fields, api, _
from datetime import datetime


class UserSession(models.Model):
    _name = "user.session"
    _description = "User Sessions"

    active = fields.Boolean(string=_("Logged"), default=True)

    state = fields.Selection([
        ('new', _('Mới')),
        ('posted', _('Đã cập nhật'))
    ], string='State', default='posted')
    status = fields.Selection([
        ('fail', _('Login Failed')),
        ('success', _('Success'))
    ], string='Trạng thái', store=True)
    action = fields.Selection([
        ('login', _('Đăng nhập')),
        ('transfer', _('Đổi vị trí'))
    ], string='Action', store=True)

    date_login = fields.Datetime(string=_("Date Login"), store=True)
    session_date = fields.Date(compute='_compute_session_date', store=True)
    user_id = fields.Integer(string=_("User ID"), store=True)
    email = fields.Char(string=_("Email"), store=True)

    employee = fields.Many2one('hr.employee', string=_("Employee"), store=True)
    department_id = fields.Many2one('hr.department', string=_("Department"), store=True)
    job_id = fields.Many2one('hr.job', string=_("Position"), store=True)

    @api.depends('date_login')
    def _compute_session_date(self):
        for rec in self:
            rec.session_date = rec.date_login.date() if rec.date_login else False

    @api.model
    def get_user_login_information(self, data=None):
        """
        Tracking user login informations.
        ex: data = {
            "user_id": int,
        }
        """

        user_id = data.get('uid', False)
        email = data.get('email', False)

        if data.get('RESULT', False) == 'SUCCESS':
            user = self.env['res.users'].search([('id', '=', user_id)])
            status = 'success'
        else:
            user = self.env['res.users'].search([('login', '=', email)])
            status = 'fail'

        employee = self.env['hr.employee'].search([('user_id', '=', user.id)], limit=1)
        job_id = False
        for department_role in user.department_role_ids:
            if user.current_department_id.id == department_role.department_id.id:
                job_id = department_role.mapped('job_id').id

        self.create({
            'user_id': user,
            'email': email,
            'employee': employee.id,
            'date_login': datetime.now(),
            'department_id': user.current_department_id.id,
            'job_id': job_id,
            'state': 'new',
            'status': status,
            'action': 'login'
        })

    @api.model
    def get_user_department_transfers(self, data=None):
        """
        Tracking user_department_transfers.
        ex: data = res
        """

        user_id = data.get('uid', False)

        if data.get('RESULT', False) == 'SUCCESS':
            user = self.env['res.users'].search([('id', '=', user_id)])
            status = 'success'

            employee = self.env['hr.employee'].search([('user_id', '=', user.id)])
            job_id = False
            for job in user.department_role_ids:
                if user.current_department_id == job.department_id:
                    job_id = job.mapped('job_id').id

            self.create({
                'user_id': user,
                'email': user.login,
                'employee': employee.id,
                'date_login': datetime.now(),
                'department_id': user.current_department_id.id,
                'job_id': job_id,
                'state': 'new',
                'status': status,
                'action': 'transfer'
            })

