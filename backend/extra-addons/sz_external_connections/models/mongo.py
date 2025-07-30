# Created by trananhdung on 18/07/2022
# -*- coding: utf-8 -*-
import pymongo.errors

from odoo import models, fields, _
from odoo.http import request
from odoo.exceptions import ValidationError
from pymongo import MongoClient
from pymongo.errors import ConnectionFailure, ServerSelectionTimeoutError
import threading
import time
import logging

_logger = logging.getLogger(__name__ + ' [MONGO DATABASE]')


class MongoConnector(models.Model):
    _name = 'mongodb.connector'
    _description = 'Mongodb Connector'

    name = fields.Char(string=_('Connector'), required=True)
    code = fields.Char(string=_('Connector Code'), required=True)
    collection = fields.Char(string=_('Collection'), required=True)

    _sql_constraints = [
        ('mongo_collection_code_unique', 'unique(code)', _('Code is Unique for mongodb collection'))
    ]

    UserSessions = {}

    def test_connection(self):
        try:
            self.__get_connection()
            raise ValidationError('Connect to Mongodb is successful!')
        except pymongo.errors.ConnectionFailure as e:
            raise ValidationError('Mongo server is not available!')
        except pymongo.errors.OperationFailure as e:
            raise ValidationError('Authentication Fail')

    def get_collection(self, code):
        """

        @param code:
        @return:
        """
        return self.search([('code', '=', code)], limit=1)

    @staticmethod
    def check_alive(connection):
        try:
            connection.server_info()
            return True
        except (ConnectionFailure, ServerSelectionTimeoutError) as e:
            _logger.warning('Service is not available or current transaction is closed!')
            return False

    @staticmethod
    def ping(connection):
        try:
            connection.admin.command('ping')
            return True
        except ConnectionFailure:
            return False

    def __get_connection(self, retry=False):
        """

        @return:
        """
        # sid = request.session.get('sid')
        config_parameter = self.env['ir.config_parameter'].sudo()
        database = config_parameter.get_param('mongo_db')

        sid = self.env.uid
        if sid in self.UserSessions:
            connection = self.UserSessions[sid]
            if self.ping(connection):
                return connection[database]
            else:
                self.UserSessions.pop(sid)
                # Reconnect to mongo if current connection is fail
                return self.__get_connection(retry)

        _logger.info('Connecting to mongodb...')
        host = config_parameter.get_param('mongo_url')
        user = config_parameter.get_param('mongo_user')
        password = config_parameter.get_param('mongo_password')
        conn_str = 'mongodb://{mongo_user}:{mongo_password}@{mongo_url}{mongo_db}'.format(mongo_user=user,
                                                                                          mongo_password=password,
                                                                                          mongo_url=host,
                                                                                          mongo_db=database)
        connection = MongoClient(conn_str)
        if self.check_alive(connection):
            self.UserSessions[sid] = connection
            _logger.info('Connected to mongodb!')
            return connection[database]
        elif retry:
            retry_times = self.env.context.get('retry_times', 0)
            if retry_times >= 5:
                raise pymongo.errors.ConnectionFailure('Mongo DB is not Available')
            time.sleep(5)
            return self.with_context(retry_times=retry_times + 1).__get_connection(retry=retry)
        else:
            raise pymongo.errors.ConnectionFailure('Mongo DB is not Available')

    def __get_collection(self, collection_path=None):
        connection = self.__get_connection()
        collection = connection[self.collection]
        if collection_path is None or not isinstance(collection_path, list):
            return collection

        sub_collection = collection
        for sub in collection_path:
            sub_collection = collection[sub]
        return sub_collection

    def mongo_insert(self, data, collection_path=None):
        """

        @param data:
        @param collection_path:
        @return:
        """
        collection = self.__get_collection(collection_path)
        if isinstance(data, list):
            return collection.insert_many(data)
        else:
            return collection.insert_one(data)

    def mongo_update_one(self, query, data, array_filters=None, collection_path=None):
        """

        @param query:
        @param data:
        @param collection_path:
        @return:
        """
        collection = self.__get_collection(collection_path)
        return collection.update_one(query, data, array_filters=array_filters)

    def mongo_update_many(self, query, data, collection_path=None):
        """

        @param query:
        @param data:
        @param collection_path:
        @return:
        """
        collection = self.__get_collection(collection_path)
        return collection.update_many(query, data)

    def mongo_find(self, query, order=None, limit=None, page=1, collection_path=None):
        """

        @param query:
        @param order:
        @param limit:
        @param page:
        @param collection_path:
        @return:
        """

        collection = self.__get_collection(collection_path)

        offset = (limit * (page - 1)) if (limit and page) else None
        if limit:
            cursor = collection.find(query).skip(offset).limit(limit)
        else:
            cursor = collection.find(query)

        if isinstance(order, dict):
            for column, direction in order.items():
                cursor = cursor.sort(column, direction)

        return cursor

    def mongo_count(self, query, skip=0, collection_path=None):
        collection = self.__get_collection(collection_path)
        return collection.count_documents(query, skip=skip)

    def mongo_aggregation(self, pipeline, collection_path=None):
        collection = self.__get_collection(collection_path=collection_path)
        return list(collection.aggregate(pipeline))

    def get_next_sequence_value(self, sequence_name):
        connection = self.__get_connection()
        config_counters = self.search([('code', '=', 'counters')])
        collection = connection[config_counters.collection]
        sequence_document = collection.find_one_and_update(
            {'_id': sequence_name},
            {'$inc': {'sequence_value': 1}},
            new=True
        )
        if sequence_document:
            return sequence_document['sequence_value']

        collection.insert_one({
            '_id': sequence_name,
            'sequence_value': 1
        })
        return 1


def clear_idle_connections():
    while True:
        _logger.info('Clear %s idle connections' % len(MongoConnector.UserSessions.keys()))
        MongoConnector.UserSessions.clear()
        time.sleep(60)


threading.Thread(target=clear_idle_connections).start()
