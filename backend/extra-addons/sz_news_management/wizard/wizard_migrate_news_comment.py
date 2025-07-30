# Created by trananhdung on 31/12/2021
# -*- coding: utf-8 -*-

import logging

from odoo import models, _

_logger = logging.getLogger(__name__)


class WizardMigrateNewsComment(models.TransientModel):
    _name = 'wizard.migrate.news.comment'
    _description = _('Migrate insider news comment from postgres DB to mongo DB')

    def action_migrate(self):
        _logger.info('action_migrate begin...')
        self.env['insider.news.comment.v2'].migrate_old_comments()
        _logger.info('action_migrate done!')

