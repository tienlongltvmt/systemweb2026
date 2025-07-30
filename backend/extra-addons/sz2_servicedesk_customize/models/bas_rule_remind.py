# -*- coding: utf-8 -*-

from odoo import fields, models, api, _
# TODO: Deprecated - Need to remove -OK

# Đã cmt init
class BasRuleRemind(models.Model):
    _name = 'bas.rule.remind'
    _description = 'Cấu hình rule nhắc nhở'

    name = fields.Char(string="Name rule", required=True)
    line_ids = fields.One2many('bas.rule.remind.line', 'rule_remind_id', string="Detail rule")


class BasRuleRemindLine(models.Model):
    _name = 'bas.rule.remind.line'
    _description = 'Bas Rule Remind Line'

    rule_remind_id = fields.Many2one('bas.rule.remind', string="Rule remind", ondelete="cascade")
    number = fields.Integer(string="Number (%)")
    send_mail_manager = fields.Boolean(string="Send mail manager", default=False)
    condition = fields.Selection([
        ('not_start', 'Not start'),
        ('deadline_exceed', 'Deadline exceed'),
    ], string="Condition", default='not_start')