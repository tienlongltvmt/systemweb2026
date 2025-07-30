from odoo import models, fields, api, exceptions, _


class Wizard_open_tag_form(models.TransientModel):
    _name = 'wizard.open.tag.form'
    _description = 'Wizard open tag form'

    def get_kind_line_active(self):
        kind_line_id = self._context.get('active_id')
        return kind_line_id

    def get_kine_line_tag(self):
        kind_line_id = self._context.get('active_id')
        tag_obj = self.env['request.kind.line'].browse(kind_line_id)
        if tag_obj and tag_obj.tag_ids:
            # sorted
            # return [(6, 0, tag_obj.tag_ids.sorted(lambda s: (s.attr_value_ids.sorted(lambda a: a.name), s.stage_id.name)).ids)]
            return [(6, 0, tag_obj.tag_ids.sorted('id').ids)]
        else:
            return [(6, 0, [])]

    kind_line_id = fields.Many2one('request.kind.line', default=get_kind_line_active)
    kind_id = fields.Many2one('request.kind')
    stage_id = fields.Many2one('request.stage')
    tag_ids = fields.Many2many('request.kind.line.tag', string='Kind Line Tag', default=get_kine_line_tag)
    attr_value_ids = fields.Many2many('bas.attribute.value', string='Attribute Value')
    request_type_id = fields.Many2one('request.type')

    @api.onchange('kind_line_id')
    def kind_line_id_change(self):
        for r in self:
            if r.kind_line_id:
                r.kind_id = r.kind_line_id.kind_id.id
                r.stage_id = r.kind_line_id.stage_id.id
                r.request_type_id = r.kind_line_id.request_type_id.id
            else:
                r.kind_line_id = r.stage_id = r.request_type_id = False

    def action_apply_tag(self):
        tag_ids = self.env['request.kind.line.tag'].search([('kind_line_id', '=', self.kind_line_id.id)])
        tag_ids.write({'kind_line_id': False})
        for r in self.tag_ids:
            r.kind_line_id = self.kind_line_id.id
            r.kind_id = self.kind_line_id.kind_id.id
