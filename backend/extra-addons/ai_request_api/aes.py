# Created by trananhdung on 26/12/2022
# -*- coding: utf-8 -*-

import base64
import hashlib
from Crypto import Random
from Crypto.Cipher import AES
import logging

_logger = logging.getLogger(__name__)


CONSTANT_KEY = '6G2av5NARHWCxpftK7GrgmAbiqT2ZJNb'


class AESCipher(object):

    def __init__(self, key=None):
        self.bs = AES.block_size
        if key is None:
            key = CONSTANT_KEY
        # self.key = hashlib.sha256(key.encode()).digest()
        self.key = key.encode()

    def encrypt(self, raw):
        """

        @param raw:
        @return:
        """
        if isinstance(raw, str):
            raw = raw.encode()
        raw = self._pad(raw)
        iv = Random.new().read(AES.block_size)
        cipher = AES.new(self.key, AES.MODE_CBC, iv)
        return base64.b64encode(iv + cipher.encrypt(raw))

    def decrypt(self, enc):
        enc = base64.b64decode(enc)
        iv = enc[:AES.block_size]
        cipher = AES.new(self.key, AES.MODE_CBC, iv)
        return self._unpad(cipher.decrypt(enc[AES.block_size:]))

    def _pad(self, s):
        return s + ((self.bs - len(s) % self.bs) * chr(self.bs - len(s) % self.bs)).encode()

    @staticmethod
    def _unpad(s):
        return s[:-ord(s[len(s)-1:])]


if __name__ == '__main__':
    """
    Test AESCipher class
    """
    safe_key = CONSTANT_KEY
    source = 'Con ca vang boi la con ca vang boi, no boi len tren roi lai boi xuong duoi.\n' \
             'Con tom 4 cang la con tom 4 cang.\n' \
             'Con cua bo ngang la con cua bo ngang, no bo sang trai roi no bo sang phai.\n' \
             'Ban nao khong ngoan la con cua no cap'
    cipher = AESCipher()
    encrypted = cipher.encrypt(source.encode())
    print('Encrypted string:\n%s' % encrypted)
    cipher2 = AESCipher()
    decrypted = cipher2.decrypt(encrypted)
    print('Decrypted string:\n%s' % decrypted.decode())
