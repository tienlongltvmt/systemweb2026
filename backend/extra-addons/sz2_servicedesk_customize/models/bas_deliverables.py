from odoo import models, fields, api


class BasDeliverablesLine(models.Model):
    _inherit = "bas.deliverables.line"

    # request_id = fields.Many2one('request.request', string='Request')
    attachment_ids = fields.Many2many('ir.attachment', 'deliverable_line_ir_attachments_rel',
                                      'deliverable_id', 'attachment_id', string='Attachments')
