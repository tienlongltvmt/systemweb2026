FROM odoo:14

COPY entrypoint.sh /
COPY BaltimoreCyberTrustRoot.crt.pem /var/lib/odoo/.postgresql/
USER root
RUN apt-get update -y && apt-get install -y --no-install-recommends python3-pandas python3-paramiko
# RUN apt-get install -y --no-install-recommends build-essential

# COPY bash /tmp/bash
# WORKDIR /tmp/bash
# RUN sh ./configure
# RUN make
# RUN make install

RUN chmod +x /entrypoint.sh
RUN pip3 install wheel
RUN pip3 install python-docx docxtpl
RUN pip3 install pyjwt
RUN pip3 install pyfcm
RUN pip3 install pymongo && pip3 install zxcvbn-python
RUN pip3 install rocket-python
USER odoo
