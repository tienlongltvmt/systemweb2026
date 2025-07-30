import React,{useState,useEffect} from 'react';
import StatusWork from '@components/Admin/DetailBusiness/StatusWork';
import HeaderDetail from '@components/Admin/DetailBusiness/HeaderDetailWork';
import ChatComponent from '@components/Admin/DetailBusiness/ChatComponent';

import { Box } from '@material-ui/core';

function ListBusiness(params) {
    

    return(
        <Box style={{
            display: 'flex', justifyContent: 'center', alignItems: 'center',
            width: '90%', height: '100%'
        }}>
            <ChatComponent /> 
        </Box>
    );
}
export default ListBusiness;