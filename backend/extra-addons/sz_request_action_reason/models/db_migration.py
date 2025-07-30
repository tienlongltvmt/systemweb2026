# Created by trananhdung on 31/10/2022
# -*- coding: utf-8 -*-

from odoo import models


class DBMigration(models.TransientModel):
    _inherit = 'wizard.db_migration'

    def button_migration_request_action_reason(self):
        self.env["request.action.reason"].action_migrate_request_action_reason()
        return {
            'type': 'ir.actions.client',
            'tag': 'display_notification',
            'params': {
                'message': 'System was migrated all request action reasons successful',
                'title': 'Request Action Reason Migration',
                'type': 'success',
                'next': {'type': 'ir.actions.act_window_close'}
            },
        }
