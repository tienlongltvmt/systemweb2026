# Created by trananhdung on 28/12/2022
# -*- coding: utf-8 -*-

import grpc
import logging
from . import document_pb2, document_pb2_grpc


_logger = logging.getLogger(__name__)

MAX_RECEIVE_MESSAGE_LENGTH = 100 * 1024 * 1024
MAX_SEND_MESSAGE_LENGTH = 100 * 1024 * 1024


class GRCPClient(object):

    def __init__(self, server):
        self.server = server

    def set_watermark(self, filename, filedata, watermark, document_id):
        with grpc.insecure_channel(self.server, options=(('grpc.max_receive_message_length', MAX_RECEIVE_MESSAGE_LENGTH),
                                                         ('grpc.max_send_message_length', MAX_SEND_MESSAGE_LENGTH))) as channel:
            stub = document_pb2_grpc.DocumentToolsServiceStub(channel)
            try:
                response = stub.AddWatermark(document_pb2.DocumentRequest(
                    filename=filename,
                    filedata=filedata,
                    watermark=watermark,
                    documentid=document_id
                ))
                if response.status == 'SUCCESS':
                    _logger.info('Call success: %s', response.message)
                    return response.data, False
                else:
                    _logger.info('Call fail: %s', response.message)
                    return False, response.message
            except grpc.RpcError as rpc_error:
                _logger.error('Call failure: %s', rpc_error)
                return False, rpc_error.args
