import React, { useEffect } from 'react';
import { getTokenRocket } from '@commons/storage';
import {LoadRocketChatIframe} from "@constants/shared"

const BASE_URL_ROCKET = process.env.URL_CHAT_API;

const IframeNone = (props) => {
    const tokenRocket = getTokenRocket();

    useEffect(() => {
        LoadRocketChatIframe(tokenRocket);
    }, [tokenRocket]);

    return (
        <iframe style={{ display: 'none' }} className="rc-iframe" id="chat-box-holder-none" allow="*" src={`${BASE_URL_ROCKET}/home?layout=embedded`} title="myframe" />
    );
};

export default IframeNone;