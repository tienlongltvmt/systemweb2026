from odoo import models, fields, api, _


class ResUsers(models.Model):
    _inherit = "res.users"

    task_ids = fields.Many2many('request.request', 'res_user_merge_request_request_rel')
    tasks = fields.Text(string="Tasks", compute='_compute_task_name', store=True)

    @api.depends('task_ids')
    def _compute_task_name(self):
        for rec in self:
            if not rec.task_ids:
                rec.tasks = False

            rec.tasks = ', '.join(rec.task_ids.mapped('name'))

