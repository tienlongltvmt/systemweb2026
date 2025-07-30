import React, { useEffect } from 'react';
import { getTokenRocket, getTokenAzure } from '@commons/storage';

const BASE_URL_ROCKET = process.env.URL_CHAT_API;

const ChatScreen = (props) => {

    return (
        <React.Fragment>
            <iframe id="chat-box-holder" 
                className="rc-iframe"
                allow="*"
                src={`${BASE_URL_ROCKET}/home?layout=embedded`}
                title="myframe" style={{ width: '100%', height: '100%', overFlowX: 'scroll' }} />
        </React.Fragment>
    );

};

export default ChatScreen;