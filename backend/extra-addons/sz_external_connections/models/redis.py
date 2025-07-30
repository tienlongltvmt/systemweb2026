# Created by trananhdung on 22/07/2022
# -*- coding: utf-8 -*-

from odoo import models, _
from odoo.http import request
import redis
import threading
import time
import logging

_logger = logging.getLogger(__name__ + ' [REDIS SERVER]')


class RedisConnector(models.AbstractModel):
    _name = 'redis.connector'
    _description = 'Redis Connector'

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
        _logger.info('Connecting to redis...')
        config = self.env['ir.config_parameter'].sudo()
        host = config.get_param('redis_host')
        port = config.get_param('redis_port')
        password = config.get_param('redis_password')
        connection = redis.Redis(host=host, port=port, password=password)
        if connection.ping():
            self.UserSessions[sid] = connection
            _logger.info('Connected to redis!')
            return connection
        elif retry:
            retry_times = self.env.context.get('retry_times', 0)
            if retry_times >= 5:
                raise redis.exceptions.ConnectionError(_('Redis Server is not available'))
            time.sleep(5)
            return self.with_context(retry_times=retry_times + 1).__get_connection(retry=retry)
        else:
            raise redis.exceptions.ConnectionError(_('Redis Server is not available'))

    def set(self, key, value, expired_time=None):
        """

        @param key:
        @param value:
        @param expired_time:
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

    def remove(self, key):
        redis_connection = self.__get_connection(True)
        redis_connection.delete(key)


def clear_idle_connections():
    while True:
        _logger.info('Clear %s idle connections' % len(RedisConnector.UserSessions.keys()))
        sessions = RedisConnector.UserSessions.values()
        RedisConnector.UserSessions.clear()
        for s in sessions:
            _logger.info('Close a redis connection')
            s.quit()
        time.sleep(60)


threading.Thread(target=clear_idle_connections).start()
