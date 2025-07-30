from odoo import models, fields, api, _, tools
import base64
import datetime
import tempfile
import os


class ProjectCommentPopup(models.TransientModel):
    _name = "project.comment.popup"
    _description = 'Project Comment Popup'

    comment = fields.Text("Comment")
    attachment_ids = fields.Many2many('ir.attachment')
    project_id = fields.Many2one('bas.project.management')
    comment_type = fields.Selection(
        selection=[('hold', 'Hold'), ('hold_to_doing', 'Hold to doing'), ('continue_doing', 'Continue doing'),
                   ('cancel', 'Cancel'), ('closed', 'Closed')])

    def do_action(self):
        if self.comment_type == 'hold':
            self.project_id.action_hold()
        elif self.comment_type == 'hold_to_doing':
            self.project_id.action_hold_to_doing()
        elif self.comment_type == 'continue_doing':
            self.project_id.action_continue_doing()
        elif self.comment_type == 'cancel':
            self.project_id.action_cancel()
        elif self.comment_type == 'closed':
            self.project_id.action_closed()
        else:
            pass

        self.project_id.get_comment_project(self.attachment_ids, self.project_id.id, self.comment, self.comment_type, create_from_be=True)
        self.attachment_ids.unlink()
