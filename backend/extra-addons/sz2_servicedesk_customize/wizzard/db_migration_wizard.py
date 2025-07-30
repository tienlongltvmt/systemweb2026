# Created by trananhdung on 23/08/2022
# -*- coding: utf-8 -*-

from odoo import models


class DBMigrationWizard(models.TransientModel):
    """
    Wizard for collect migration functions
    All migrations function should implement in this model by inheriting then add some needed function for migrating
    ex:
    class AttachmentMigration(models.TransientModel):
        _inherit = 'wizard.db_migration'

        def action_migrate_request_attachments(self):
            # do something

    After implementing migrating function, we need to show button on the form-view
    """
    _name = 'wizard.db_migration'
    _description = 'Wizard Database Migration'
