from datetime import datetime
from dateutil.relativedelta import relativedelta
from odoo import models, fields, api, _
from .request_request import (AVAILABLE_PRIORITIES,
                              AVAILABLE_IMPACTS,
                              AVAILABLE_URGENCIES)


class RequestType(models.Model):
    _name = "request.type"
    _inherit = [
        'mail.thread',
        'generic.mixin.name_with_code',
        'generic.mixin.track.changes',
    ]
    _description = "Request Type"

    name = fields.Char(copy=False, translate=False)
    code = fields.Char(copy=False)
    kind_id = fields.Many2one('request.kind', index=True)
    active = fields.Boolean(default=True, index=True)
    description = fields.Text(translate=True)
    note_html = fields.Html(
        translate=True,
        help="Short note about request type, that will"
             " be displayed just before request text.")  # TODO: Deprecated - need to remove
    instruction_html = fields.Html(translate=True)  # TODO: Deprecated - need to remove
    default_request_text = fields.Html(translate=True)  # TODO: Deprecated - need to remove
    help_html = fields.Html(translate=True)  # TODO: Deprecated - need to remove
    category_ids = fields.Many2many(
        'request.category',
        'request_type_category_rel', 'type_id', 'category_id',
        'Categories', required=False, index=True)

    tag_category_ids = fields.Many2many(
        'generic.tag.category', 'request_type_tag_category_rel',
        'type_id', 'category_id', string='Tag Categories',
        domain=[('model_id.model', '=', 'request.request')],
        help='Restrict available tags for requests of this type '
             'by these categories')  # TODO: Deprecated - need to remove

    # Priority configuration
    complex_priority = fields.Boolean(
        default=True,
        help="When creating request, users select "
             "Impact and Urgency of request. Priority "
             "will be automatically computed depending on "
             "these parameters"
    )
    default_priority = fields.Selection(
        selection=AVAILABLE_PRIORITIES,
        default='3'
    )
    default_impact = fields.Selection(
        selection=AVAILABLE_IMPACTS,
        required=True, string='Critical Level',
        default='1'
    )

    default_urgency = fields.Selection(
        selection=AVAILABLE_URGENCIES,
        required=True, string='Priority Level',
        default='1'
    )

    # Stages
    stage_ids = fields.One2many(
        'request.stage', 'request_type_id', string='Stages', copy=True)
    stage_count = fields.Integer(
        compute='_compute_stage_count', readonly=True)
    start_stage_id = fields.Many2one(
        'request.stage', ondelete='set null',
        compute='_compute_start_stage_id', readonly=True, store=True,
        help="The initial stage for new requests of this type. To change, "
             "on the Stages page, click the crossed arrows icon and drag "
             "the desired stage to the top of the list.")
    color = fields.Char(default='rgba(240,240,240,1)')
    r_department_ids = fields.Many2many('hr.department', string='Request Department')

    # Routes
    route_ids = fields.One2many(
        'request.stage.route', 'request_type_id',
        string='Stage Routes')
    route_count = fields.Integer(
        'Routes', compute='_compute_route_count', readonly=True)

    sequence_id = fields.Many2one(
        'ir.sequence', 'Sequence', ondelete='restrict',
        help="Use this sequence to generate names for requests for this type")

    # Requests
    request_ids = fields.One2many(
        'request.request', 'type_id', 'Requests', readonly=True, copy=False)
    request_count = fields.Integer(
        'All Requests', readonly=True)  # TODO: Deprecated - need to remove
    request_open_count = fields.Integer(readonly=True,
        string="Open Requests")  # TODO: Deprecated - need to remove
    request_closed_count = fields.Integer(readonly=True,
        string="Closed Requests")  # TODO: Deprecated - need to remove
    # Open requests
    request_open_today_count = fields.Integer(readonly=True,
        string="New Requests For Today")  # TODO: Deprecated - need to remove
    request_open_last_24h_count = fields.Integer(readonly=True,
        string="New Requests For Last 24 Hour")  # TODO: Deprecated - need to remove
    request_open_week_count = fields.Integer(readonly=True,
        string="New Requests For Week")  # TODO: Deprecated - need to remove
    request_open_month_count = fields.Integer(readonly=True,
        string="New Requests For Month")  # TODO: Deprecated - need to remove
    # Closed requests
    request_closed_today_count = fields.Integer(readonly=True,
        string="Closed Requests For Today")  # TODO: Deprecated - need to remove
    request_closed_last_24h_count = fields.Integer(readonly=True,
        string="Closed Requests For Last 24 Hour")  # TODO: Deprecated - need to remove
    request_closed_week_count = fields.Integer(readonly=True,
        string="Closed Requests For Week")  # TODO: Deprecated - need to remove
    request_closed_month_count = fields.Integer(readonly=True,
        string="Closed Requests For Month")  # TODO: Deprecated - need to remove
    # Deadline requests
    request_deadline_today_count = fields.Integer(readonly=True,
        string="Deadline Requests For Today")  # TODO: Deprecated - need to remove
    request_deadline_last_24h_count = fields.Integer(readonly=True,
        string="Deadline Requests For Last 24 Hour")  # TODO: Deprecated - need to remove
    request_deadline_week_count = fields.Integer(readonly=True,
        string="Deadline Requests For Week")  # TODO: Deprecated - need to remove
    request_deadline_month_count = fields.Integer(readonly=True,
        string="Deadline Requests For Month")  # TODO: Deprecated - need to remove
    # Unassigned requests
    request_unassigned_count = fields.Integer(readonly=True,
        string="Unassigned Requests")  # TODO: Deprecated - need to remove

    # Notification Settins
    send_default_created_notification = fields.Boolean(default=True)  # TODO: Deprecated - need to remove
    created_notification_show_request_text = fields.Boolean(default=True)  # TODO: Deprecated - need to remove
    created_notification_show_response_text = fields.Boolean(default=False)  # TODO: Deprecated - need to remove
    send_default_assigned_notification = fields.Boolean(default=True)  # TODO: Deprecated - need to remove
    assigned_notification_show_request_text = fields.Boolean(default=True)  # TODO: Deprecated - need to remove
    assigned_notification_show_response_text = fields.Boolean(default=False)  # TODO: Deprecated - need to remove
    send_default_closed_notification = fields.Boolean(default=True)  # TODO: Deprecated - need to remove
    closed_notification_show_request_text = fields.Boolean(default=True)  # TODO: Deprecated - need to remove
    closed_notification_show_response_text = fields.Boolean(default=True)  # TODO: Deprecated - need to remove
    send_default_reopened_notification = fields.Boolean(default=True)  # TODO: Deprecated - need to remove
    reopened_notification_show_request_text = fields.Boolean(default=True)  # TODO: Deprecated - need to remove
    reopened_notification_show_response_text = fields.Boolean(default=False)  # TODO: Deprecated - need to remove

    # Timesheets
    use_timesheet = fields.Boolean()  # TODO: Deprecated - need to remove
    timesheet_activity_ids = fields.Many2many(
        comodel_name='request.timesheet.activity',
        relation='request_type__timesheet_activity__rel',
        column1='request_type_id',
        column2='activity_id')  # TODO: Deprecated - need to remove

    allow_urgent = fields.Boolean(string='Allow urgent', default=True)
    # type = fields.Selection([('cms', 'CMS'), ('service_desk', 'Service Desk'), ('task', 'Task'), ], default='cms', string='Type of request')

    _sql_constraints = [
        ('name_uniq',
         'UNIQUE (name)',
         'Name must be unique.'),
        ('code_uniq',
         'UNIQUE (code)',
         'Code must be unique.'),
    ]

    @api.depends('request_ids')
    def _compute_request_count(self):
        RequestRequest = self.env['request.request']
        now = datetime.now()
        for record in self:
            record.request_count = len(record.request_ids)
            record.request_closed_count = RequestRequest.search_count([
                ('closed', '=', True),
                ('type_id', '=', record.id)
            ])
            record.request_open_count = RequestRequest.search_count([
                ('closed', '=', False),
                ('type_id', '=', record.id)
            ])

            today_start = now.replace(
                hour=0, minute=0, second=0, microsecond=0)
            yesterday = now - relativedelta(days=1)
            week_ago = now - relativedelta(weeks=1)
            month_ago = now - relativedelta(months=1)
            # Open requests
            record.request_open_today_count = RequestRequest.search_count([
                ('date_created', '>=', today_start),
                ('closed', '=', False),
                ('type_id', '=', record.id)
            ])
            record.request_open_last_24h_count = RequestRequest.search_count([
                ('date_created', '>', yesterday),
                ('closed', '=', False),
                ('type_id', '=', record.id)
            ])
            record.request_open_week_count = RequestRequest.search_count([
                ('date_created', '>', week_ago),
                ('closed', '=', False),
                ('type_id', '=', record.id)
            ])
            record.request_open_month_count = RequestRequest.search_count([
                ('date_created', '>', month_ago),
                ('closed', '=', False),
                ('type_id', '=', record.id)
            ])
            # Closed requests
            record.request_closed_today_count = RequestRequest.search_count([
                ('date_closed', '>=', today_start),
                ('closed', '=', True),
                ('type_id', '=', record.id)
            ])
            record.request_closed_last_24h_count = (
                RequestRequest.search_count([
                    ('date_closed', '>', yesterday),
                    ('closed', '=', True),
                    ('type_id', '=', record.id)
                ]))
            record.request_closed_week_count = RequestRequest.search_count([
                ('date_closed', '>', week_ago),
                ('closed', '=', True),
                ('type_id', '=', record.id)
            ])
            record.request_closed_month_count = RequestRequest.search_count([
                ('date_closed', '>', month_ago),
                ('closed', '=', True),
                ('type_id', '=', record.id)
            ])
            # Deadline requests
            record.request_deadline_today_count = RequestRequest.search_count([
                ('deadline_date', '>=', today_start),
                ('closed', '=', False),
                ('type_id', '=', record.id)
            ])
            record.request_deadline_last_24h_count = (
                RequestRequest.search_count([
                    ('deadline_date', '>', yesterday),
                    ('closed', '=', False),
                    ('type_id', '=', record.id)
                ]))
            record.request_deadline_week_count = RequestRequest.search_count([
                ('deadline_date', '>', week_ago),
                ('closed', '=', False),
                ('type_id', '=', record.id)
            ])
            record.request_deadline_month_count = RequestRequest.search_count([
                ('deadline_date', '>', month_ago),
                ('closed', '=', False),
                ('type_id', '=', record.id)
            ])
            # Unassigned requests
            record.request_unassigned_count = RequestRequest.search_count([
                ('user_id', '=', False),
                ('type_id', '=', record.id)
            ])

    @api.depends('stage_ids')
    def _compute_stage_count(self):
        for record in self:
            record.stage_count = len(record.stage_ids)

    @api.depends('route_ids')
    def _compute_route_count(self):
        for record in self:
            record.route_count = len(record.route_ids)

    @api.depends('stage_ids', 'stage_ids.sequence',
                 'stage_ids.request_type_id')
    def _compute_start_stage_id(self):
        """ Compute start stage for requests of this type
            using following logic:

            - stages have field 'sequence'
            - stages are ordered by value of this field.
            - it is possible from ui to change stage order by dragging them
            - get first stage for stages related to this type

        """
        for rtype in self:
            if rtype.stage_ids:
                rtype.start_stage_id = rtype.stage_ids.sorted(
                    key=lambda r: r.sequence)[0]
            else:
                rtype.start_stage_id = False

    def _create_default_stages_and_routes(self):
        self.ensure_one()
        stage_new = self.env['request.stage'].create({
            'name': _('New'),
            'code': 'new',
            'request_type_id': self.id,
            'sequence': 5,
            'type_id': self.env.ref(
                'generic_request.request_stage_type_draft').id,
        })
        stage_close = self.env['request.stage'].create({
            'name': _('Closed'),
            'code': 'close',
            'request_type_id': self.id,
            'sequence': 10,
            'closed': True,
            'type_id': self.env.ref(
                'generic_request.request_stage_type_closed_ok').id,
        })
        self.env['request.stage.route'].create({
            'name': _('Close'),
            'stage_from_id': stage_new.id,
            'stage_to_id': stage_close.id,
            'request_type_id': self.id,
        })

    def name_get(self):
        # This is required to avoid access rights errors when tracking values
        # in chatter. (At least in Odoo 10.0)
        return super(RequestType, self.sudo()).name_get()

    @api.model
    def create(self, vals):
        r_type = super(RequestType, self).create(vals)

        # ko sinh stage vs route mac dinh khi tao request type
        # if not r_type.start_stage_id and self.env.context.get(
        #         'create_default_stages'):
        #     r_type._create_default_stages_and_routes()

        return r_type

    def action_create_default_stage_and_routes(self):
        self._create_default_stages_and_routes()

    def action_request_type_diagram(self):
        self.ensure_one()
        action = self.env['generic.mixin.get.action'].get_action_by_xmlid(
            'generic_request.action_type_window',
            context={'default_request_type_id': self.id},
        )
        action.update({
            'res_model': 'request.type',
            'res_id': self.id,
            'views': [(False, 'diagram_plus'), (False, 'form')],
        })
        return action

    def action_type_request_open_today_count(self):
        self.ensure_one()
        today_start = datetime.now().replace(
            hour=0, minute=0, second=0, microsecond=0)
        return self.env['generic.mixin.get.action'].get_action_by_xmlid(
            'generic_request.action_stat_request_count',
            domain=[
                ('date_created', '>=', today_start),
                ('closed', '=', False),
                ('type_id', '=', self.id)])

    def action_type_request_open_last_24h_count(self):
        self.ensure_one()
        yesterday = datetime.now() - relativedelta(days=1)
        return self.env['generic.mixin.get.action'].get_action_by_xmlid(
            'generic_request.action_stat_request_count',
            domain=[
                ('date_created', '>', yesterday),
                ('closed', '=', False),
                ('type_id', '=', self.id)])

    def action_type_request_open_week_count(self):
        self.ensure_one()
        week_ago = datetime.now() - relativedelta(weeks=1)
        return self.env['generic.mixin.get.action'].get_action_by_xmlid(
            'generic_request.action_stat_request_count',
            domain=[
                ('date_created', '>', week_ago),
                ('closed', '=', False),
                ('type_id', '=', self.id)])

    def action_type_request_open_month_count(self):
        self.ensure_one()
        month_ago = datetime.now() - relativedelta(months=1)
        return self.env['generic.mixin.get.action'].get_action_by_xmlid(
            'generic_request.action_stat_request_count',
            domain=[
                ('date_created', '>', month_ago),
                ('closed', '=', False),
                ('type_id', '=', self.id)])

    def action_type_request_closed_today_count(self):
        self.ensure_one()
        today_start = datetime.now().replace(
            hour=0, minute=0, second=0, microsecond=0)
        return self.env['generic.mixin.get.action'].get_action_by_xml(
            'generic_request.action_stat_request_count',
            context={'search_default_filter_closed': 1},
            domain=[
                ('date_closed', '>=', today_start),
                ('closed', '=', True),
                ('type_id', '=', self.id)])

    def action_type_request_closed_last_24h_count(self):
        self.ensure_one()
        yesterday = datetime.now() - relativedelta(days=1)
        return self.env['generic.mixin.get.action'].get_action_by_xml(
            'generic_request.action_stat_request_count',
            context={'search_default_filter_closed': 1},
            domain=[
                ('date_closed', '>', yesterday),
                ('closed', '=', True),
                ('type_id', '=', self.id)])

    def action_type_request_closed_week_count(self):
        self.ensure_one()
        week_ago = datetime.now() - relativedelta(weeks=1)
        return self.env['generic.mixin.get.action'].get_action_by_xml(
            'generic_request.action_stat_request_count',
            context={'search_default_filter_closed': 1},
            domain=[
                ('date_closed', '>', week_ago),
                ('closed', '=', True),
                ('type_id', '=', self.id)])

    def action_type_request_closed_month_count(self):
        self.ensure_one()
        month_ago = datetime.now() - relativedelta(months=1)
        return self.env['generic.mixin.get.action'].get_action_by_xml(
            'generic_request.action_stat_request_count',
            context={'search_default_filter_closed': 1},
            domain=[
                ('date_closed', '>', month_ago),
                ('closed', '=', True),
                ('type_id', '=', self.id)])

    def action_type_request_deadline_today_count(self):
        self.ensure_one()
        today_start = datetime.now().replace(
            hour=0, minute=0, second=0, microsecond=0)
        return self.env['generic.mixin.get.action'].get_action_by_xmlid(
            'generic_request.action_stat_request_count',
            domain=[
                ('deadline_date', '>=', today_start),
                ('closed', '=', False),
                ('type_id', '=', self.id)])

    def action_type_request_deadline_last_24h_count(self):
        self.ensure_one()
        yesterday = datetime.now() - relativedelta(days=1)
        return self.env['generic.mixin.get.action'].get_action_by_xmlid(
            'generic_request.action_stat_request_count',
            domain=[
                ('deadline_date', '>', yesterday),
                ('closed', '=', False),
                ('type_id', '=', self.id)])

    def action_type_request_deadline_week_count(self):
        self.ensure_one()
        week_ago = datetime.now() - relativedelta(weeks=1)
        return self.env['generic.mixin.get.action'].get_action_by_xmlid(
            'generic_request.action_stat_request_count',
            domain=[
                ('deadline_date', '>', week_ago),
                ('closed', '=', False),
                ('type_id', '=', self.id)])

    def action_type_request_deadline_month_count(self):
        self.ensure_one()
        month_ago = datetime.now() - relativedelta(months=1)
        return self.env['generic.mixin.get.action'].get_action_by_xmlid(
            'generic_request.action_stat_request_count',
            domain=[
                ('deadline_date', '>', month_ago),
                ('closed', '=', False),
                ('type_id', '=', self.id)])

    def action_type_request_unassigned_count(self):
        self.ensure_one()
        return self.env['generic.mixin.get.action'].get_action_by_xmlid(
            'generic_request.action_stat_request_count',
            domain=[
                ('user_id', '=', False),
                ('type_id', '=', self.id)])

    @api.model
    def name_search(self, name='', args=None, operator='ilike', limit=100):
        names1 = super(RequestType, self).name_search(name=name, args=args, operator=operator, limit=limit)
        names2 = []
        if name:
            domain = [('code', '=ilike', '%' + name + '%')]
            names2 = self.search(domain, limit=limit).name_get()
        return list(set(names1) | set(names2))[:limit]