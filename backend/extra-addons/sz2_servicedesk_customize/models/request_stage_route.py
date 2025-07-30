# -*- coding: utf-8 -*-

from odoo import models, fields, api, _
from odoo.exceptions import (ValidationError, AccessError)


class RequestStage(models.Model):
    _inherit = 'request.stage'
    _parent_store = True
    _parent_order = 'name'

    parent_id = fields.Many2one(
        'request.stage', 'Parent Stage', index=True,
        ondelete='restrict',
        tracking=True,
        help="Parent stage")
    parent_path = fields.Char(index=True)
    child_ids = fields.One2many(
        'request.stage', 'parent_id', 'Step', readonly=True)

    started = fields.Boolean(
        index=True, help="Is request on this stage started?")
    default_create = fields.Boolean(default=False, string="Default create")
    flag_cancel = fields.Boolean(string="Cancel", default=False)
    receive_info = fields.Boolean(string="Receive Information", default=False)
    flag_active = fields.Boolean(default=False, string="Active")
    waiting_done = fields.Boolean(string="Waiting confirm done", default=False)
    refuse_done = fields.Boolean(string="Refuse done", default=False)
    # co tu choi
    flag_reject = fields.Boolean(string='Reject', default=False)
    flag_validation = fields.Boolean(string="Thẩm định", default=False)
    default_for_non_wkf = fields.Boolean(string='Default Stage for Non-workflow CMS Request', default=False,
                                         help='Giai đoạn mặc định dùng cho chủ đề không có workflow')
    default_category_id = fields.Many2one(comodel_name='request.category', string=_('Default Request Category'),
                                          help='Loại công việc mặc định của giai đoạn dùng cho chủ đề không có Workflow')
    is_has_wkf = fields.Boolean(string='Is has wkf', default=True)

    @api.onchange('request_type_id')
    def _onchange_request_type_id(self):
        for stage in self:
            if stage.request_type_id:
                return {'domain': {'parent_id': [('id', 'in', stage.request_type_id.stage_ids.ids)]}}
            else:
                return {'domain': {'parent_id': [('id', 'in', [])]}}

    @api.constrains('receive_info', 'approved', 'flag_cancel')
    def _check_unique_flag_stage(self):
        if len(self.env['request.stage'].search([('receive_info', '=', True)])) > 1:
            raise ValidationError(_("There is already a stage that has been flagged as Receive Information"))
        if len(self.env['request.stage'].search([('approved', '=', True)])) > 1:
            raise ValidationError(_("There is already a stage that has been flagged as Approved"))
        if len(self.env['request.stage'].search([('waiting_done', '=', True)])) > 1:
            raise ValidationError(_("There is already a stage that has been flagged as waiting done"))
        if len(self.env['request.stage'].search([('refuse_done', '=', True)])) > 1:
            raise ValidationError(_("There is already a stage that has been flagged as refuse done"))
        if len(self.env['request.stage'].search([('flag_validation', '=', True)])) > 1:
            raise ValidationError(_("There is already a stage that has been flagged as Validation"))
        for line in self:
            if (line.receive_info and line.approved) or (line.receive_info and line.flag_cancel) or (line.approved and line.flag_cancel):
                raise ValidationError(_('Only one of the flags can be ticked: Receive Information / Cancel / Approved. Do not tick these flags at the same time.'))


class RequestStageRoute(models.Model):
    _inherit = 'request.stage.route'

    start = fields.Boolean(
        related='stage_from_id.started', store=True, index=True, readonly=True,
        help='If set, then this route will start request')
    default_create = fields.Boolean(default=False, string="Default create")
    # categ_ids = fields.Many2many('request.category', 'stage_route_categ_ref', 'route_id', 'categ_id', string="Category")

    def hook_before_stage_change(self, request):
        if request.stage_id.approved or request.stage_id.waiting_done or request.stage_id.refuse_done:
            return
        else:
            return super(RequestStageRoute, self).hook_before_stage_change(request=request)

    @api.model
    def ensure_route(self, request, to_stage_id):
        """ Ensure that route to specified stage_id for this request exists
            and current user have right to use it

            :return: return route for this move
        """
        route = request.type_id.sub_stage_line_ids.mapped('sub_route_ids'). \
            filtered(lambda r: r.stage_from_id.id == request.stage_id.id and r.stage_to_id.id == to_stage_id)
        stage_wd = self.env['request.stage'].browse(to_stage_id) if to_stage_id else None
        if stage_wd and (stage_wd.waiting_done or stage_wd.refuse_done):
            return route
        if not route and not request.stage_id.approved and not stage_wd.flag_reject and \
                not request.flag_reject and not request.waiting_done and not request.refuse_done:
            RequestStage = self.env['request.stage']
            stage = RequestStage.browse(to_stage_id) if to_stage_id else None
            raise ValidationError(
                _("Cannot move request to this stage: no route.\n"
                  "\tRequest: %s\n"
                  "\tTo stage id: %s\n"
                  "\tTo stage name: %s\n"
                  "\tFrom stage name: %s\n"
                  "") % (request.name,
                         to_stage_id,
                         stage.name if stage else None,
                         request.stage_id.name if request.stage_id else None)
            )
        if route:
            route._ensure_can_move(request)
        return route
