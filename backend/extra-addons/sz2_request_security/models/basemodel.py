# -*- coding:utf-8 -*-
from odoo import fields, models, api, _
from odoo.exceptions import ValidationError
from odoo.osv import expression
from odoo.http import request
import requests
import json
import logging
from requests.auth import HTTPBasicAuth
from odoo.exceptions import MissingError

_logger = logging.getLogger(__name__)

def _write(self, vals):
    # low-level implementation of write()
    if not self:
        return True

    self._check_concurrency()
    cr = self._cr

    # determine records that require updating parent_path
    parent_records = self._parent_store_update_prepare(vals)

    # determine SQL values
    columns = []                    # list of (column_name, format, value)

    for name, val in sorted(vals.items()):
        if name in ['write_uid', 'write_date']:
            continue
        if self._log_access and name in models.LOG_ACCESS_COLUMNS and not val:
            continue
        field = self._fields[name]
        assert field.store

        if field.deprecated:
            _logger.warning('Field %s is deprecated: %s',
                            field, field.deprecated)

        assert field.column_type
        columns.append((name, field.column_format, val))

    # if self._log_access:
    #     if not vals.get('write_uid'):
    #         columns.append(('write_uid', '%s', self._uid))
    #     if not vals.get('write_date'):
    #         columns.append(('write_date', '%s', AsIs("(now() at time zone 'UTC')")))

    # update columns
    if columns:
        query = 'UPDATE "%s" SET %s WHERE id IN %%s' % (
            self._table, ','.join('"%s"=%s' % (
                column[0], column[1]) for column in columns),
        )
        params = [column[2] for column in columns]
        for sub_ids in cr.split_for_in_conditions(set(self.ids)):
            cr.execute(query, params + [sub_ids])
            if cr.rowcount != len(sub_ids):
                raise MissingError(
                    _('One of the records you are trying to modify has already been deleted (Document type: %s).', self._description)
                    + '\n\n({} {}, {} {})'.format(_('Records:'),
                                                    sub_ids[:6], _('User:'), self._uid)
                )

    # update parent_path
    if parent_records:
        parent_records._parent_store_update()

    return True


models.BaseModel._write = _write