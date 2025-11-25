FROM devsuperappcrsea01.azurecr.io/myewh/base:1.0.0
USER root
COPY DigiCertGlobalRootCA.crt.pem /tmp/root.crt
RUN pip3 install shareplum==0.5.1
RUN pip3 install grpcio-tools==1.48.2
RUN pip3 install pycryptodome==3.16.0
RUN pip3 install langcodes==3.3.0
RUN pip3 install google-auth==2.36.0 
RUN pip3 install google-auth-oauthlib==1.2.1
RUN pip3 install google-auth-httplib2==0.2.0
RUN pip3 install firebase-admin==6.8.0
# USER odoo
COPY extra-addons/. /mnt/extra-addons/