import React,{useEffect,useState} from 'react';
import ChatScreenComponent from '@components/Admin/ChatScreen';
import axios from 'axios';
import {getLoginRocketApi} from '@services/apis/chat';
import * as chatActions from '@actions/chat';
import { withRouter } from 'react-router';
import { connect,useSelector,useDispatch } from 'react-redux';
import {
    bindActionCreators, compose,
} from 'redux';

const RocketChatContainer =(props)=>{
    return(
        <ChatScreenComponent />
    );
};

const mapStateToProps = (state) => ({

});
const mapDispatchToProps = (dispatch) => ({
    chatActionCreators :bindActionCreators(chatActions,dispatch),
});

const withConnect = connect(mapStateToProps, mapDispatchToProps);

export default compose(
    withRouter,
    withConnect,
)(RocketChatContainer);