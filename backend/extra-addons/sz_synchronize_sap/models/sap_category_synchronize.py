# -*- coding:utf-8 -*-

import logging
from datetime import datetime
import requests
from requests.auth import HTTPBasicAuth
from odoo import models
from ast import literal_eval
import time

_logger = logging.getLogger(__name__)


class SapCategorySynchronize(models.AbstractModel):
    _name = 'sap.category.synchronize'
    _description = 'Sap Category Synchronize'

    def _get_published_model_action(self):
        published_model_action = super(SapCategorySynchronize, self)._get_published_model_action()
        published_model_action.extend([
            'synchronize',
            'execute_job_synchronize'
        ])
        return published_model_action

    def execute_job_synchronize(self):
        category_items = self.__get_category_items_from_config()
        return self.synchronize(category_items)

    def __get_category_items_from_config(self):
        s_sap_synchronize_category_types = self.env['ir.config_parameter'].sudo().get_param(
            'sz_synchronize_sap.sap_synchronize_category_types',
            None)
        if not s_sap_synchronize_category_types:
            raise Exception('Please config sz_synchronize_sap.sap_synchronize_category_types')
        s_sap_synchronize_category_types = s_sap_synchronize_category_types.replace('\n', '').replace(' ', '')
        return literal_eval(s_sap_synchronize_category_types)

    def synchronize(self, category_items):
        sap_url = self.__build_sap_url(category_items)
        sap_bank_category_url = self.__build_sap_bank_category_url()

        try:
            start_time = datetime.now()
            formatted_sap_data = self._get_sap_category_item(sap_url)
            _logger.info("sap.category.synchronize synchronize sap_url=[%s] with duration [%s]" % (
                sap_url, (datetime.now() - start_time)))

            formatted_sap_bank_category_data = self._get_sap_bank_item(sap_bank_category_url)
            formatted_sap_data.extend(formatted_sap_bank_category_data)

            active_formatted_sap_data = self.__get_active_data(formatted_sap_data)

            start_time = datetime.now()
            self.env['mst.pick.list'].delete_all()
            _logger.info(
                "sap.category.synchronize synchronize delete_all with duration [%s]" % (datetime.now() - start_time))

            start_time = datetime.now()
            self._insert_data(active_formatted_sap_data)
            _logger.info("sap.category.synchronize synchronize _insert_data with duration [%s]" % (
                    datetime.now() - start_time))

            self.__save_log(category_items=category_items,
                            sap_url=sap_url + "|" + sap_bank_category_url,
                            state='success',
                            result='Synchronize success!')
            _logger.info("sap.category.synchronize synchronize __save_log success!")

            start_time = datetime.now()
            self.clear_cache_category()
            _logger.info("sap.category.synchronize synchronize clear_cache_category success with duration [%s]!" % (
                    datetime.now() - start_time))
            return 'success'
        except Exception as ex:
            self.env.cr.rollback()
            _logger.info("sap.category.synchronize synchronize fail due to: %s!" % ex.__repr__())
            self.__save_log(category_items=category_items,
                            sap_url=sap_url + "|" + sap_bank_category_url,
                            state='error',
                            result='Fail due to: ' + ex.__repr__())
            return 'error'

    def _get_sap_category_item(self, sap_url):
        auth = self.__get_auth()
        headers = {
            'Content-type': 'application/json',
        }

        result = self.__get_sap_category_item_recursive(sap_url, auth, headers)
        formatted_data = [self.__format_raw_data(raw_data) for raw_data in result]

        return formatted_data

    def _get_sap_bank_item(self, sap_bank_category_url) -> list:
        auth = self.__get_auth()
        headers = {
            'Content-type': 'application/json',
        }

        result = self.__get_sap_category_item_recursive(sap_bank_category_url, auth, headers)
        formatted_result = [self.__format_bank_raw_data(raw_data) for raw_data in result]

        return formatted_result

    def __build_sap_bank_category_url(self):
        base_url = self.env['ir.config_parameter'].sudo().get_param('sz_synchronize_sap.sap_bank_category_url')

        s_restriction_properties = '$select=' + self.__get_bank_restriction_properties()
        return base_url + "?" + s_restriction_properties + "&$format=Json"

    def __get_bank_restriction_properties(self) -> str:
        s_restriction_properties = self.env['ir.config_parameter'].sudo().get_param(
            'sz_synchronize_sap.s_bank_restriction_properties',
            None)
        if not s_restriction_properties:
            raise Exception('Please config sz_synchronize_sap.s_bank_restriction_properties')
        return s_restriction_properties

    def __build_sap_url(self, category_items):
        base_url = self.env['ir.config_parameter'].sudo().get_param('sz_synchronize_sap.sap_category_url')

        formatted_category_items = ["'%s'" % item for item in category_items]
        s_category_items = ','.join(formatted_category_items)
        filter = "$filter=PickListV2_id in " + s_category_items

        s_restriction_properties = '$select=' + self.__get_restriction_properties()
        return base_url + "?" + filter + "&" + s_restriction_properties + "&$format=Json"

    def __get_restriction_properties(self) -> str:
        s_restriction_properties = self.env['ir.config_parameter'].sudo().get_param(
            'sz_synchronize_sap.s_restriction_properties',
            None)
        if not s_restriction_properties:
            raise Exception('Please config sz_synchronize_sap.s_restriction_properties')
        return s_restriction_properties

    def __get_auth(self) -> HTTPBasicAuth:
        user_name = self.env['ir.config_parameter'].sudo().get_param('sz_synchronize_sap.sap_category_username')
        password = self.env['ir.config_parameter'].sudo().get_param('sz_synchronize_sap.sap_category_password')
        return HTTPBasicAuth(username=user_name,
                             password=password)

    def __get_sap_category_item_recursive(self, sap_url, auth, headers) -> list:
        _logger.info("sap.category.synchronize __get_sap_category_item_recursive with sap_url=[%s]" % sap_url)
        result = []

        req = requests.get(sap_url, auth=auth, headers=headers)
        req.raise_for_status()

        data_object = req.json()['d']
        data = data_object['results']
        result.extend(data)

        if '__next' in data_object:
            next_url = data_object['__next']
            all_next_data = self.__get_sap_category_item_recursive(sap_url=next_url, auth=auth, headers=headers)
            result.extend(all_next_data)

        return result

    def __get_active_data(self, sap_data):
        active_data = []
        STATUS_ACTIVES = ['A']
        for data in sap_data:
            if data['status'] not in STATUS_ACTIVES:
                continue

            effective_start_date = self.__convert_to_int_time(
                data['effective_start_date']) if 'effective_start_date' in data else None
            if not effective_start_date:
                active_data.append(data)
                continue

            index_same_data = self.__find_index_same_data(active_data, data)
            if index_same_data == -1:
                active_data.append(data)
                continue

            same_data = active_data[index_same_data]
            effective_start_date_same_data = self.__convert_to_int_time(same_data['effective_start_date'])
            if effective_start_date > effective_start_date_same_data:
                # overwrite
                active_data[index_same_data] = data

        return active_data

    def __convert_to_int_time(self, datetime_json):
        return int(datetime_json[6:-2])

    def __find_index_same_data(self, sap_datas: list, data: dict) -> int:
        for sap_data in sap_datas:
            if sap_data['type'] == data['type'] and sap_data['option_id'] == data['option_id']:
                return sap_datas.index(sap_data)
        return -1

    def _insert_data_sap(self, sap_raw_data: list) -> None:
        data = [self.__format_raw_data(raw_data) for raw_data in sap_raw_data]
        self.env['mst.pick.list'].create(data)

    def _insert_data(self, formatted_sap_data: list) -> None:
        formatted_sap_data = [{'value': data['value'] if 'value' in data else '',
                               'value_us': data['value_us'] if 'value_us' in data else '',
                               'value_localized': data['value_localized'] if 'value_localized' in data else '',
                               'value_vi': data['value_vi'] if 'value_vi' in data else '',
                               'external_code': data['external_code'] if 'external_code' in data else '',
                               'option_id': data['option_id'] if 'option_id' in data else '',
                               'status': data['status'] if 'status' in data else '',
                               'type': data['type'] if 'type' in data else '',
                               'parent_code': data['parent_code'] if 'parent_code' in data else '',
                               'default_value_vn': data['default_value_vn'] if 'default_value_vn' in data else ''
                               } for data in
                              formatted_sap_data]
        self.env['mst.pick.list'].create(formatted_sap_data)

    def __format_raw_data(self, raw_data) -> dict:
        return {
            'value': raw_data['label_defaultValue'],
            'value_us': raw_data['label_en_US'],
            'value_localized': raw_data['label_localized'],
            'value_vi': raw_data['label_vi_VN'],
            'external_code': raw_data['externalCode'],
            'option_id': raw_data['optionId'],
            'status': raw_data['status'],
            'type': raw_data['PickListV2_id'],
            'parent_code': raw_data['parentPickListValue'],
            'effective_start_date': raw_data['PickListV2_effectiveStartDate'],
            'default_value_vn': raw_data['label_vi_VN'] if raw_data['label_vi_VN'] != None else raw_data[
                'label_defaultValue']
        }

    def __format_bank_raw_data(self, bank_raw_data):
        return {
            'value': bank_raw_data['bankName'],
            'value_us': bank_raw_data['bankName'],
            'value_localized': bank_raw_data['bankName'],
            'value_vi': bank_raw_data['bankName'],
            'external_code': bank_raw_data['externalCode'],
            'option_id': bank_raw_data['externalCode'],
            'status': bank_raw_data['effectiveStatus'],
            'type': 'banklist',
            'default_value_vn': bank_raw_data['bankName']
        }

    def __save_log(self, category_items, sap_url, state, result) -> None:
        self.env['sap.category.synchronize.log'].create({
            'name': self.__build_log_name(category_items),
            'url': sap_url,
            'state': state,
            'result': result,
            'create_date': datetime.now(),
        })

    def __build_log_name(self, category_items):
        return 'Synchronize get data category %s from SAP' % ','.join(category_items)

    def clear_cache_category(self) -> None:
        redis_connector = self.env['redis.paperless.connector']
        pattern_key_delete = self.env['ir.config_parameter'].sudo().get_param('redis_paperless_pattern_key_category')
        keys_delete = redis_connector.keys(pattern_key_delete)
        _logger.info("sap.category.synchronize clear_cache_category keys_delete: %s" % keys_delete)
        if keys_delete:
            redis_connector.remove(*keys_delete)
