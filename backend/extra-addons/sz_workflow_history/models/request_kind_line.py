from odoo import models, fields, api
from odoo.tools.safe_eval import safe_eval


class RequestKindLine(models.Model):
    _inherit = 'request.kind.line'

    history_ids = fields.One2many('workflow.history', 'kind_line_id', string='History')

    _TRACKING_FIELD_VALUES = {
        'categ_line_ids': "', '.join(record.categ_line_ids.categ_ids.mapped('display_name'))",
        'department_id': "record.department_id.id and ('[' + record.department_id.code + '] ' + record.department_id.name) or 'N/A'",
        'attribute_ids': "', '.join(record.attribute_ids.mapped('display_name'))",
        'attribute_value_ids': "', '.join(record.attribute_value_ids.mapped('display_name'))",
        'is_private': "str(record.is_private)",
        'active': "str(record.active)"
    }

    def _get_published_model_action(self):
        published_model_action = super(RequestKindLine, self)._get_published_model_action()
        published_model_action.extend([
            'get_list_wkf_history'
        ])
        return published_model_action

    def _get_model_action_permissions(self):
        published_action_permissions = super(RequestKindLine, self)._get_model_action_permissions()
        published_action_permissions.update({
            'get_list_wkf_history': ['ai_masterdata_importer.res_permissions_masterdata_workflow',
                                     'ai_masterdata_importer.res_permissions_master_data_view',
                                     'ai_masterdata_importer.res_permissions_master_data_view_all']
        })
        return published_action_permissions

    def get_list_wkf_history(self, filter_conditions=None, limit=20, page=1, sort='create_date desc'):
        """

        @param filter_conditions:
        @param limit:
        @param page:
        @param sort:
        @return:
        """
        self.ensure_one()
        if filter_conditions is None:
            filter_conditions = {}
        filter_conditions.update(kind_line_id=self.id)
        return self.env['workflow.history'].get_list_wkf_history(
            filter_conditions=filter_conditions, limit=limit, page=page, sort=sort
        )

    def _compare_value(self, old_vals, new_vals):
        list_add = []
        list_del = []
        for old_val in old_vals:
            if old_val not in new_vals:
                list_del.append(old_val)
        for new_val in new_vals:
            if new_val not in old_vals:
                list_add.append(new_val)
        return list_add, list_del

    def _get_attribute_value(self, attribute, new_att_val):
        attribute_value_ids = attribute.line_ids.mapped('attribute_value_id').ids
        current_att_vals = self.attribute_value_ids.mapped('id')
        list_att = []
        list_current = []
        for att_cur in current_att_vals:
            if att_cur in attribute_value_ids:
                list_current.append(att_cur)
        for att_val in new_att_val:
            if att_val in attribute_value_ids:
                list_att.append(att_val)
        list_add, list_delete = self._compare_value(list_current, list_att)
        return list_add, list_delete

    def _get_current_record_values(self):
        vals = {}
        for f, vstr in self._TRACKING_FIELD_VALUES.items():
            vals.update({
                f: safe_eval(vstr, {'record': self, 'str': str})
            })
        return vals

    def _get_description_for_history(self, old_vals, new_vals):
        """

        @param old_vals:
        @param new_vals:
        @return:
        """
        change_log = self.env.context.get('change_log', {'log': ''})
        log = change_log.get('log')
        description = ''
        for f in self._TRACKING_FIELD_VALUES:
            old_val = old_vals[f]
            new_val = new_vals[f]
            if old_val != new_val:
                description += f'<li><b>{self._fields[f]._description_string(self.with_context(lang="vi_VN").env)}</b>: {old_val or "N/A"} &rarr; {new_val}</li>'
        if description:
            log += f'<div>Thay đổi thông tin chung: <ul style="margin-top: 0">{description}</ul></div>'
        change_log.update(log=log)
        return log

    def create_from_api(self, workflow_data):
        return super(RequestKindLine, self.with_context(create_new_workflow=True)).create_from_api(workflow_data)

    def update_from_api(self, workflow_data):
        change_log = {'log': ''}
        res = super(RequestKindLine, self.with_context(change_log=change_log)).update_from_api(workflow_data)
        log_string = change_log['log']
        if log_string:
            self.env['workflow.history'].create_history_wkf(self.id, log_string)
        return res

    def update_from_api_by_values(self, values):
        for wkf in self:
            change_log = {'log': ''}
            super(RequestKindLine, wkf.with_context(change_log=change_log)).update_from_api_by_values(values)
            log_string = change_log['log']
            if log_string:
                self.env['workflow.history'].create_history_wkf(wkf.id, log_string)
        return {
            'RESULT': 'SUCCESS',
            'MESSAGE': 'Cập nhật thành công!',
        }

    @api.model
    def create(self, vals):
        res = super(RequestKindLine, self).create(vals)
        res.env['workflow.history'].create_history_wkf(res.id, '<div>Tạo mới Workflow</div>')
        return res

    def write(self, vals):
        old_vals = self._get_current_record_values()
        res = super(RequestKindLine, self).write(vals)
        new_vals = self._get_current_record_values()
        self._get_description_for_history(old_vals, new_vals)
        return res


class RequestKindLineTag(models.Model):
    _inherit = 'request.kind.line.tag'

    _TRACKING_FIELD_VALUES = {
        'category_id': "record.category_id.display_name",
        'department_id': "'[' + record.department_id.code + '] ' + record.department_id.name",
        'attribute_ids': "', '.join(record.attribute_ids.mapped('display_name'))",
        'attr_value_ids': "', '.join(record.attr_value_ids.mapped('display_name'))",
        'step': "record.step"
    }

    def _get_current_record_values(self):
        vals = {}
        for f, vstr in self._TRACKING_FIELD_VALUES.items():
            vals.update({
                f: safe_eval(vstr, {'record': self, 'str': str})
            })
        return vals

    def _get_description_for_history(self, old_vals, new_vals):
        """

        @param old_vals:
        @param new_vals:
        @return:
        """
        change_log = self.env.context.get('change_log', {'log': ''})
        log = change_log.get('log')
        description = ''
        for f in self._TRACKING_FIELD_VALUES:
            old_val = old_vals[f]
            new_val = new_vals[f]
            if old_val != new_val:
                description += f'<li><b>{self._fields[f]._description_string(self.with_context(lang="vi_VN").env)}</b>: {old_val or "N/A"} &rarr; {new_val}</li>'
        if description:
            log += f'<div>Cập nhật bước <b>{self.id}</b>: <ul style="margin-top: 0">{description}</ul></div>'
        change_log.update(log=log)
        return log

    def _get_attribute(self, list_attr_vals):
        list_attr = []
        for attr_val in list_attr_vals:
            bas_attr_lines = self.env['bas.attribute.line'].search(
                [('attribute_value_id', '=', attr_val), ('attribute_id', '!=', False)])
            if bas_attr_lines.attribute_id.id not in list_attr:
                list_attr.append(bas_attr_lines.attribute_id.id)
        return list_attr

    def _get_del_or_add_attribute(self, old_att_vals, new_att_vals):
        list_old_attr = []
        list_add = []
        list_delete = []
        list_new_attr = self._get_attribute(new_att_vals)
        if old_att_vals:
            list_old_attr = self._get_attribute(old_att_vals)
            for a_del in list_old_attr:
                if a_del not in list_new_attr:
                    list_delete.append(a_del)
        for a_add in list_new_attr:
            if a_add not in list_old_attr:
                list_add.append(a_add)
        return list_add, list_delete

    def _get_description_for_unlink_tag(self):
        change_log = self.env.context.get('change_log', {'log': ''})
        log = change_log.get('log', '')
        current_vals = self._get_current_record_values()
        description = ''
        for f in self._TRACKING_FIELD_VALUES:
            description += f'<li><b>{self._fields[f]._description_string(self.with_context(lang="vi_VN").env)}</b>: {current_vals[f]}</li>'
        log += f'<div>Xóa bỏ bước <b>{self.id}</b>: <ul>{description}</ul></div>'

        current_stage = self.search([('kind_line_id', '=', self.kind_line_id.id),
                                     ('stage_id', '=', self.stage_id.id),
                                     ('id', '!=', self.id)])
        if not current_stage:
            log += f'<div>Xóa bỏ giai đoạn <b>{self.stage_id.name}</b></div>'
        change_log.update(log=log)

    def _get_description_for_create_wkf_step(self):
        change_log = self.env.context.get('change_log', {'log': ''})
        log = change_log.get('log')
        new_stage = self.search([('kind_line_id', '=', self.kind_line_id.id),
                                 ('stage_id', '=', self.stage_id.id),
                                 ('id', '!=', self.id)])
        if not new_stage:
            log += f'<div>Thêm mới giai đoạn <b>{self.stage_id.name}</b></div>'

        log += f'<div>Thêm mới bước <b>{self.id}</b></div>'
        change_log.update(log=log)

    @api.model
    def create(self, vals):
        res = super(RequestKindLineTag, self).create(vals)
        if not self.env.context.get('create_new_workflow', False):
            # res.env['workflow.history'].create_history_wkf(res.kind_line_id.id, f"Thêm bước {res.id}")
            res._get_description_for_create_wkf_step()
        return res

    def write(self, vals):
        res = True
        for r in self:
            old_vals = r._get_current_record_values()
            res = res and super(RequestKindLineTag, r).write(vals)
            new_vals = r._get_current_record_values()
            r._get_description_for_history(old_vals, new_vals)
        return res

    def unlink(self):
        for r in self:
            history_vals = r._get_description_for_unlink_tag()
            if history_vals:
                self.env['workflow.history'].create_history_wkf(r.kind_line_id.id, history_vals)
        res = super(RequestKindLineTag, self).unlink()
        return res
