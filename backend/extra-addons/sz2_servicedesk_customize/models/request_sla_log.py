# -*- coding: utf-8 -*-

from datetime import datetime, date, timedelta
from dateutil.relativedelta import relativedelta
from odoo import models, fields, api, _
from odoo.exceptions import UserError, AccessError, ValidationError, Warning
import collections
import pytz
import calendar
# TODO: Deprecated - Need to remove


class RequestSlaLog(models.Model):
    _inherit = 'request.sla.log'

    bas_limit_time = fields.Integer(compute='compute_bas_limit_time', store=True)

    @api.depends('date_prev', 'date', 'stage_id', 'request_id.child_ids', 'request_id.child_ids.sla_log_ids')
    def compute_bas_limit_time(self):
        def get_hour_minute(time):
            "convert float thanh gio va phut"
            res = list()
            for i in '{0:02.0f}:{1:02.0f}'.format(*divmod(time * 60, 60)).split(':') or [0, 0]:
                res.append(int(i))
            return res

        compare = lambda x, y: collections.Counter(x) == collections.Counter(y)
        for r in self:
            bas_limit_time = 0
            if r.date_prev and r.date:
                bas_limit_time = (r.date-r.date_prev).total_seconds()
                request_id = r.request_id
                if request_id:
                    child_ids = request_id.child_ids.filtered(lambda l: l.tag_id)
                    if child_ids:
                        bas_limit_time = sum(child_ids.filtered(lambda l: l.parent_stage_id == r.stage_id).mapped('sla_log_ids.bas_limit_time'))
                    else:
                        if request_id.parent_id:
                            # tag_line_ids = request_id.type_id.sla_rule_ids.mapped('line_ids').filtered(lambda l: l.department_id == request_id.assign_department and l.stage_id == request_id.parent_stage_id)
                            tag_line_ids = request_id.type_id.sla_rule_ids.mapped('line_ids').filtered(
                                lambda l: l.department_id == request_id.assign_department and l.stage_id == request_id.parent_stage_id and compare(l.attr_value_ids.ids,
                                                                                                                                 request_id.attribute_value_ids.ids) and request_id.category_id.id in l.categ_ids.ids)
                        else:
                            # tag_line_ids = request_id.type_id.sla_rule_ids.mapped('line_ids').filtered(lambda l: l.department_id == request_id.assign_department)
                            tag_line_ids = request_id.type_id.sla_rule_ids.mapped('line_ids').filtered(
                                lambda l: l.department_id == request_id.assign_department and compare(l.attr_value_ids.ids,
                                                                                             request_id.attribute_value_ids.ids) and request_id.category_id.id in l.categ_ids.ids)
                        if tag_line_ids:
                            tag_line_ids = tag_line_ids[0].tag_line_ids.filtered(lambda l: l.default_urgency == request_id.default_urgency or l.default_urgency == '0')
                            if tag_line_ids:
                                diff_hour = self.env['kind.line.tag.line']._get_tz_hours_diff()
                                bas_limit_time = tag_line_ids[0]._get_bas_limit_time1(r.date_prev + timedelta(hours=diff_hour), r.date + timedelta(hours=diff_hour))

            r.bas_limit_time = bas_limit_time
