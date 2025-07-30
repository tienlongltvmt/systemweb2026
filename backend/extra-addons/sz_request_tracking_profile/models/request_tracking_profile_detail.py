import itertools
from odoo import fields, api, models, _
from odoo.exceptions import ValidationError, MissingError, AccessError, UserError
from datetime import datetime, timedelta, date
from odoo.osv import expression


class RequestTrackingProfileDetail(models.Model):
    _name = 'request.tracking.profile.detail'
    _description = 'Request Tracking Profile Detail'

    tracking_id = fields.Many2one('request.tracking.profile', required=True)
    person_in_charge = fields.Many2one(comodel_name='res.users', string='Người phụ trách', required=True)
    request_group_id = fields.Many2many('request.group', 'request_group_tracking_rel', 'detail_id', 'request_group_id',
                                        string='Loại hồ sơ', required=True)
    date_from = fields.Datetime(string='Hiệu lực từ')
    date_to = fields.Datetime(string='Hiệu lực đến')

    def is_active(self, checked_date=False):
        """
        Getting status
        @return:
        """
        now = datetime.now()
        if checked_date:
            return not ((self.date_from and self.date_from > checked_date) or (
                        self.date_to and self.date_to < checked_date))
        else:
            return not ((self.date_from and self.date_from > now) or (self.date_to and self.date_to < now))

    def _get_published_model_action(self):
        published_model_action = super(RequestTrackingProfileDetail, self)._get_published_model_action()
        published_model_action.extend([
            'get_info_person_check_request_group',
        ])
        return published_model_action

    def _get_model_action_permissions(self):
        published_action_permissions = super(RequestTrackingProfileDetail, self)._get_model_action_permissions()
        published_action_permissions.update({
            'get_info_person_check_request_group': [
                'sz_request_tracking_profile.res_permissions_manage_list_request_tracking',
                'sz_request_tracking_profile.res_permissions_manage_request_group',
            ],
        })
        return published_action_permissions

    def get_info_person_check_request_group(self, filter_conditions, page=1, limit=20):
        user_id = filter_conditions.get('user_id', False)
        active_date = filter_conditions.get('active_date', False)
        active_status = filter_conditions.get('active_status', False)
        re_group_name = filter_conditions.get('re_group_name', '')
        tracking_request_status = filter_conditions.get('tracking_request_status', False)

        columns = []
        rows = []
        total_records = 0
        params, params_count = (), ()

        offset = limit * (page - 1) if (limit and page) else None

        check_active_status = f"'{datetime.now()}' BETWEEN rtpd.date_from AND rtpd.date_to"
        domain_active_date = '1 = 1'
        domain_user_id = '1 = 1'
        domain_tracking_status = f"rtp.status = 'approved'"

        re_group_name = '%%%s%%' % str(re_group_name)
        params += (re_group_name, re_group_name)
        params_count += (re_group_name, re_group_name)
        tz = self.env['kind.line.tag.line']._get_tz_hours_diff()
        diff_tz = timedelta(hours=tz)
        if active_date:
            active_date = datetime.strptime(active_date, '%Y-%m-%d') - diff_tz
            domain_active_date = f"'{active_date}' BETWEEN rtpd.date_from AND rtpd.date_to"

        if active_status:
            active_status = datetime.strptime(active_status, '%Y-%m-%d') - diff_tz
            check_active_status = f"'{active_status}' BETWEEN rtpd.date_from AND rtpd.date_to"

        if tracking_request_status:
            domain_tracking_status = f"rtp.status IN %s"
            if len(tracking_request_status) == 1:
                params += ((tracking_request_status[0],), re_group_name, re_group_name, (tracking_request_status[0],))
            else:
                if not isinstance(tracking_request_status, tuple):
                    tracking_request_status = tuple(tracking_request_status)
                params += (tracking_request_status, re_group_name, re_group_name, tracking_request_status)
        else:
            params += (re_group_name, re_group_name)

        if user_id:
            domain_user_id = f"rtpd.person_in_charge in %s"
            if not isinstance(user_id, tuple) and not isinstance(user_id, list):
                raise TypeError(_("Tham số user_id truyền vào phải là kiểu Array!"))
            user_ids = []
            for u in user_id:
                if not isinstance(u, int):
                    raise TypeError(_("Tham số user_id truyền vào phải là kiểu Array và dữ liệu phải là kiểu Int!"))
                else:
                    user_ids.append(u)
            params += (tuple(user_ids),)
            params_count += (tuple(user_ids),)

        #   Get Detail User Tracking Request Group
        query_data = f'''
                              SELECT DISTINCT (ru.id) AS user_id, ru.active AS ru_active, he.name AS user_name, he.work_email AS work_email,
                                                rg.id AS rg_id, rg.name AS rg_name, rg.code AS rg_code, rg.active AS rg_active,
                                                rtp.id AS rtp_id, ({check_active_status}) AS manage_status,
                                                (rtpd.date_to - rtpd.date_from) AS date_period
                              FROM request_tracking_profile_detail rtpd
                              LEFT JOIN request_tracking_profile rtp ON rtp.id = rtpd.tracking_id
                              LEFT JOIN request_group_tracking_rel rgtr ON rtpd.id = rgtr.detail_id
                              LEFT JOIN request_group rg ON rgtr.request_group_id = rg.id
                              LEFT JOIN res_users ru ON ru.id = rtpd.person_in_charge
                              LEFT JOIN hr_employee he ON he.user_id = ru.id
                              WHERE (rg.name ILIKE %s OR rg.code ILIKE %s)
                              AND {domain_active_date}
                              AND {domain_tracking_status}
                              AND rtpd.person_in_charge IN (SELECT DISTINCT (rtpd.person_in_charge) AS user_id
                                                            FROM request_tracking_profile_detail rtpd
                                                            LEFT JOIN request_tracking_profile rtp ON rtp.id = rtpd.tracking_id
                                                            LEFT JOIN request_group_tracking_rel rgtr ON rtpd.id = rgtr.detail_id
                                                            LEFT JOIN request_group rg ON rgtr.request_group_id = rg.id
                                                            WHERE (rg.name ILIKE %s OR rg.code ILIKE %s)
                                                            AND {domain_active_date}
                                                            AND {domain_tracking_status}
                                                            AND {domain_user_id}
                                                            LIMIT {limit}
                                                            OFFSET {offset})
                              ORDER BY ru.id, rg.id, manage_status DESC
                              '''

        self._cr.execute(query_data, params)
        data_result = self._cr.dictfetchall()

        if not data_result:
            return {
                'columns': columns,
                'data': rows,
                'total_records': total_records,
            }

        list_request_group_ids = []
        temp_rg_id = 0
        child_row = []
        temp_user_id = 0

        for index in range(len(data_result)):
            #   List Request Group Write to Columns
            #   Check Duplicated Request Group In Columns
            if data_result[index]['rg_id'] not in list_request_group_ids:
                list_request_group_ids.append(data_result[index]['rg_id'])
                columns.append({
                    'id': data_result[index]['rg_id'],
                    'name': data_result[index]['rg_name'],
                    'code': data_result[index]['rg_code']
                    # 'active': data_result[index]['rg_active']
                })

            #   List Detail User Write to Row
            if temp_user_id == 0 or temp_user_id == data_result[index]['user_id']:
                temp_user_id = data_result[index]['user_id']
                #   Check Duplicated Request Group In Detail User Manage
                if data_result[index]['rg_id'] != temp_rg_id or temp_rg_id == 0:
                    temp_rg_id = data_result[index]['rg_id']
                    child_row.append({
                        'id': data_result[index]['rg_id'],
                        'name': data_result[index]['rg_name'],
                        'code': data_result[index]['rg_code'],
                        'active': data_result[index]['manage_status'],
                        'tracking_request_id': data_result[index]['rtp_id']
                    })
            else:
                # Write Data User to Rows
                rows.append({
                    'user': {
                        'id': data_result[index - 1]['user_id'],
                        'name': data_result[index - 1]['user_name'],
                        'email': data_result[index - 1]['work_email']
                        # 'active': data_result[index - 1]['ru_active']
                    },
                    'codes': child_row
                })
                child_row = []
                temp_rg_id = 0

                # Set Temp User ID = New User ID and Write New Data User to Rows
                temp_user_id = data_result[index]['user_id']
                #   Check Duplicated Request Group In Detail User Manage
                if data_result[index]['rg_id'] != temp_rg_id or temp_rg_id == 0:
                    temp_rg_id = data_result[index]['rg_id']
                    child_row.append({
                        'id': data_result[index]['rg_id'],
                        'name': data_result[index]['rg_name'],
                        'code': data_result[index]['rg_code'],
                        'active': data_result[index]['manage_status'],
                        'tracking_request_id': data_result[index]['rtp_id']
                    })

            # Write Last Data User to Rows
            if index == len(data_result) - 1:
                rows.append({
                    'user': {
                        'id': data_result[index]['user_id'],
                        'name': data_result[index]['user_name'],
                        'email': data_result[index]['work_email']
                        # 'active': data_result[index]['ru_active']
                    },
                    'codes': child_row
                })

        #   Get Total User Tracking Request Group
        query_count_record = f'''
                            SELECT COUNT(DISTINCT rtpd.person_in_charge)
                            FROM request_tracking_profile_detail rtpd
                            LEFT JOIN request_tracking_profile rtp ON rtp.id = rtpd.tracking_id
                            LEFT JOIN request_group_tracking_rel rgtr ON rtpd.id = rgtr.detail_id
                            LEFT JOIN request_group rg ON rgtr.request_group_id = rg.id
                            WHERE (rg.name ILIKE %s OR rg.code ILIKE %s)
                            AND {domain_active_date}
                            AND {domain_tracking_status}
                            AND {domain_user_id}
        '''
        self._cr.execute(query_count_record, params_count)
        total_records = self._cr.fetchone()

        res = {
            'columns': columns,
            'data': rows,
            'total_records': total_records[0],
        }

        return res
