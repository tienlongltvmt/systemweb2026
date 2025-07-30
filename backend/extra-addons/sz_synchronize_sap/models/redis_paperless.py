# Created by huypv02 on 23/09/2022
# -*- coding: utf-8 -*-

import logging
import threading
import time

import redis

from odoo import models, _

_logger = logging.getLogger(__name__ + ' [REDIS SERVER]')


class RedisPaperlessConnector(models.AbstractModel):
    _name = 'redis.paperless.connector'
    _description = 'Redis Paperless Connector'

    UserSessions = {}

    def __get_connection(self, retry=False):
        # sid = request.session.get('sid')
        sid = self.env.uid
        if sid in self.UserSessions:
            connection = self.UserSessions.get(sid)
            if connection.ping():
                _logger.info('Get existed connection for current session!')
                return connection
            else:
                self.UserSessions.pop(sid)
                return self.__get_connection(retry=retry)
        _logger.info('Connecting to redis paperless...')
        config = self.env['ir.config_parameter'].sudo()
        host = config.get_param('redis_paperless_host')
        port = config.get_param('redis_paperless_port')
        password = config.get_param('redis_paperless_password')
        connection = redis.Redis(host=host, port=port, password=password)
        if connection.ping():
            self.UserSessions[sid] = connection
            _logger.info('Connected to redis paperless!')
            return connection
        elif retry:
            retry_times = self.env.context.get('retry_times', 0)
            if retry_times >= 5:
                raise redis.exceptions.ConnectionError(_('Redis Paperless Server is not available'))
            time.sleep(5)
            return self.with_context(retry_times=retry_times + 1).__get_connection(retry=retry)
        else:
            raise redis.exceptions.ConnectionError(_('Redis Paperless Server is not available'))

    def set(self, key, value, expired_time=None):
        """

        @param key:
        @param value:
        @return:
        """
        redis_connection = self.__get_connection(True)
        return redis_connection.set(key, value, ex=expired_time)

    def get(self, key, datatype=str):
        """

        @param key:
        @param datatype:
        @return:
        """

        redis_connection = self.__get_connection(True)
        if key not in redis_connection:
            return None
        value = redis_connection.get(key).decode('utf-8')
        return datatype(value)

    def set_expire(self, key, expired_time):
        redis_connection = self.__get_connection(True)
        redis_connection.expire(key, expired_time)

    def remove(self, *key):
        redis_connection = self.__get_connection(True)
        redis_connection.delete(*key)

    def keys(self, pattern: str) -> list:
        redis_connection = self.__get_connection(True)
        return redis_connection.keys(pattern)

def clear_idle_connections():
    while True:
        _logger.info('Clear %s idle connections' % len(RedisPaperlessConnector.UserSessions.keys()))
        RedisPaperlessConnector.UserSessions.clear()
        time.sleep(60)


threading.Thread(target=clear_idle_connections).start()
