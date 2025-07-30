# -*- coding: utf-8 -*-

from odoo import fields, models, api, _
from odoo.exceptions import ValidationError
from bs4 import BeautifulSoup
from mistletoe import markdown
from html2text import HTML2Text


def html_to_text(html_str):
    """
    Convert html to raw text
    @param html_str: html string
    @return:
    """
    if not html_str:
        return html_str
    markdown_str = HTML2Text().handle(html_str)
    html2_str = markdown(markdown_str)
    plain_text = BeautifulSoup(html2_str, features="lxml").getText()
    return plain_text


class RequestAssignment(models.Model):
    _name = 'request.assignment'
    _description = 'Request Assignment'

    user_id = fields.Many2one('res.users', string='Task Assignor')
    recipient_id = fields.Many2one('res.users', string='Task Recipient')
    old_assignee_id = fields.Many2one('res.users', string='Old Assignee')
    request_id = fields.Many2one('request.request', required=True)
    reason = fields.Text(string='Reason')
    type = fields.Selection([('reject_task', 'Reject Task'), ('reassign', 'Reassign'), ('refuse', 'Refuse')], required=True, string='')

    @api.model
    def create(self, vals):
        reason_text = vals.get('reason', None)
        if reason_text:
            vals.update(reason=html_to_text(reason_text))
        return super(RequestAssignment, self).create(vals)
