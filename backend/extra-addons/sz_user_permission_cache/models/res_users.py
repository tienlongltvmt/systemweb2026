# Created by trananhdung on 18/11/2022
# -*- coding: utf-8 -*-
import json
from datetime import datetime as time
import logging

from odoo import models

_logger = logging.getLogger(__name__ + ' [PERMISSION CHECKING]')


class ResUsers(models.Model):
    _inherit = 'res.users'

    def _get_published_model_action(self):
        published_model_action = super(ResUsers, self)._get_published_model_action()
        published_model_action.extend([
            'poc_performance_get_permission'
        ])
        return published_model_action

    def _query_user_permission_ids(self):
        """

        @return:
        """
        if not self.current_department_id.id:
            return []
        self.env.cr.execute(f"""
        SELECT 
            "p"."id"
        FROM 
            "res_users" AS "u"
            JOIN "res_user_department_roles" AS "dr" ON "dr"."user_id" = "u"."id"
            JOIN "res_roles" AS "r" ON "dr"."role_id" = "r"."id"
            JOIN "res_role_permission_rel" AS "rp" ON "rp"."role_id" = "r"."id"
            JOIN "res_permissions" AS "p" ON "rp"."permission_id" = "p"."id"
        WHERE
            "u"."id" = %s
            AND "dr"."department_id" = %s
        """, (self.id, self.current_department_id.id))
        data = self.env.cr.fetchall()
        return [row[0] for row in data]

    def get_user_permissions(self, use_cache=True):
        """

        @param use_cache:
        @return:
        """
        self.ensure_one()
        if not use_cache:
            return self._query_user_permission_ids()
        user_permissions_key = f'systemz.permissions_by_user_{self.id}'
        redis_pool = self.env['redis.connector']
        value = redis_pool.get(key=user_permissions_key)
        if value:
            return json.loads(value)
        else:
            permissions = self._query_user_permission_ids()
            redis_pool.set(key=user_permissions_key, value=str(permissions))
            return permissions

    def refresh_permission_cache(self):
        redis_pool = self.env['redis.connector']
        for u in self:
            user_permissions_key = f'systemz.permissions_by_user_{u.id}'
            redis_pool.remove(user_permissions_key)
        return True

    def poc_performance_get_permission(self, number_of_call=100):
        """

        @return:
        """
        user = self.env.user

        cached_permissions = None
        queried_permissions = None
        t = time.now()
        for i in range(number_of_call):
            cached_permissions = user.get_user_permissions(use_cache=True)
        _logger.info('Time to run with caching redis: %s' % (time.now() - t))

        t = time.now()
        for i in range(number_of_call):
            queried_permissions = user.get_user_permissions(use_cache=False)
        _logger.info('Time to run with direct query: %s' % (time.now() - t))

        return {
            'cached_permissions': cached_permissions,
            'queried_permissions': queried_permissions
        }

    def write(self, vals):
        """

        @param vals:
        @return:
        """
        res = super(ResUsers, self).write(vals)

        if 'current_department_id' in vals:
            self.refresh_permission_cache()

        return res
