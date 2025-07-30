from odoo import models, fields, api, _


class HrDepartment(models.Model):
    _inherit = 'hr.department'

    _rec_name = 'code'
