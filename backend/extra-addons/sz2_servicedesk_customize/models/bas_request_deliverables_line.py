# -*- coding:utf-8 -*-

from odoo import fields, models, api, _
# TODO: Deprecated - Need to remove


class BasRequestDeliverablesLine(models.Model):
    _name = "bas.request.deliverables.line"
    _description = 'Bas Request Deliverables Line'

    name = fields.Char(string='Deliverables Line Name', required=True)
    code = fields.Char(string='Code', required=True)
    result = fields.Char(string='Result')
    require_complete = fields.Boolean(string='Require Complete', default=False)
    completed = fields.Boolean(string='Completed', default=False)
    request_id = fields.Many2one('request.request', string='Request')
    attachment_ids = fields.Many2many('ir.attachment', 'request_deliverable_line_ir_attachments_rel',
                                      'deliverable_id', 'attachment_id', string='Attachments')