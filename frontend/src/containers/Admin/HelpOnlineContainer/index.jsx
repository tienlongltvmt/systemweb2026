import React, { useEffect, useRef, useState } from 'react';
import withWidth from '@material-ui/core/withWidth';
import Header from '@components/Header';
import ReConnectAzureHelper from '@helpers/CommonDialog/ReConnectAzure';
import {getUserInfoAruze} from '@commons/storage'
import useStyles from './styles';
import {Button, Grid, Typography, Box, IconButton} from '@material-ui/core';
import arrowBack from '@assets/icon/arrow/arrow-back.svg'
import arrowNext from '@assets/icon/arrow/arrow-next.svg'
import parse from 'html-react-parser'
import {searchMenuByKeywork,getContentHelp} from '@services/apis/helpOnline'
import { compose } from 'redux';
import { withRouter } from 'react-router';
import { LoadingHelper } from '@helpers/';

function HelpOnlineContainer(props) {
    const { children } = props;
    const classes = useStyles();
    const [content, setContent] = useState();
    const [dataMenu, setDataMenu] = useState();
    const [currentMenu, setCurrentMenu] = useState();
    const [titleMenu, setTitleMenu] = useState();
    const userInfoAzure = getUserInfoAruze();
    const [isLoading,setIsLoading] = useState(false);
    const [urlVideo, setUrlVideo] = useState([]);

    const contentDiv = useRef(null);

    function getId(url) {
        const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
        const match = url.match(regExp);
    
        return (match && match[2].length === 11)
          ? match[2]
          : null;
    }

    const showVideo = (video_links) =>{
        const videoId = getId(video_links);
        const iframeMarkup = '<iframe width="560" height="315" src="//www.youtube.com/embed/' 
            + videoId + '" frameborder="0" allowfullscreen></iframe>';
        return iframeMarkup;
    }
        


    const searchMenu = async (keyWord)=>{
        
        const payload = {
            login: userInfoAzure.login,
            params: {
                keyword: ""
            }
        }
    
        await searchMenuByKeywork(payload).then(data=>{
            if (data.data.result.RESULT === 'SUCCESS') {
                setDataMenu(data.data.result.DATA);
            }
            const content = JSON.parse(localStorage.getItem('content'));
            if (content) {
                handleGetContent(content.id);
                setTitleMenu(content.title);
                setUrlVideo(content.video_links);
            } else {
                handleGetContent(data.data.result.DATA[0]?.id)
                setTitleMenu(data.data.result.DATA[0]?.title)
                setUrlVideo(data.data.result.DATA[0]?.video_links)
            }
        });
      }

    useEffect(()=>{
          searchMenu();
      },[])

      const handleGetContent = async(id, title,video_links)=>{
        setIsLoading(true)
        const payload = {
            login: userInfoAzure.login,
            id:id,
        }
        const data = await getContentHelp(payload);
        if (data.status === 200) {
            setContent(data.data)
            setCurrentMenu(id);
            setTitleMenu(title ? title : JSON.parse(localStorage.getItem('content'))?.title);
            setIsLoading(false)
            setUrlVideo(video_links ? video_links : JSON.parse(localStorage.getItem('content')?.video_links));
        } else{
            setIsLoading(false)
        }
      }
    const[currentIndexPage, setCurrentIndexPage] = useState(-1);
    const handleButtonView = () => {
        const currentIndex = dataMenu && dataMenu.findIndex((item,e)=>item.id === currentMenu);
        setCurrentIndexPage(currentIndex);
    }

    useEffect(()=>{
        handleButtonView()
    },[currentMenu,dataMenu])

    const handleClose = ()=>{
        setIsLoading(false);
    }

    const handleScrollToTop = () => {
        if (contentDiv) {
            contentDiv.current.scrollTo({top:0, behavior:'smooth'});
        }
    }

    useEffect(()=>{
        handleScrollToTop();
    },[currentMenu])

    return (
        <div style={{display:'flex'}}>
            <ReConnectAzureHelper />
            <Header
                isHelpOnline={true}
                setContent={setContent}
                currentMenu={currentMenu}
                setCurrentMenu={setCurrentMenu}
                titleMenu={titleMenu}
                setTitleMenu={setTitleMenu}
                dataMenu={dataMenu}
                setIsLoading={setIsLoading}
                setUrlVideo={setUrlVideo}
            />
            <LoadingHelper
                onCloseDialog={handleClose}
                openDialog={isLoading}
                />
            <main className={classes.content}>
                <div className={classes.toolbar} ref={contentDiv} id='contentBlock'>
                    <div>{urlVideo && urlVideo?.map(item => {
                        return (
                            <div style={{textAlign:'center', marginBottom:20}}>
                                <div className="videoLink">
                                    {parse(showVideo(item[1]))}
                                </div>
                                <div style={{fontSize:16, fontWeight:600}}>
                                    {item[0]}
                                </div>
                            </div>
                        )
                    })
                    }
                        {content && parse(`${content}`)}
                    </div>
                </div>
                    {dataMenu && currentMenu &&
                        <Box className={classes.buttonBottom}>
                            <Grid item container>
                                <Grid md={6} item>
                                    {((currentIndexPage !== -1) && currentIndexPage > 0) &&
                                        <Button className={classes?.btnPrevious} onClick={()=>handleGetContent(dataMenu[currentIndexPage - 1]?.id,dataMenu[currentIndexPage - 1]?.title,dataMenu[currentIndexPage - 1]?.video_links)}>
                                            <img src={arrowBack} style={{left:20,position:'absolute'}}/>
                                            <p className={classes?.prevText}>Trước</p>
                                            <Typography className={classes?.txtTitle}>{dataMenu[currentIndexPage - 1]?.title}</Typography>
                                        </Button>
                                    }
                                </Grid>
                                <Grid md={6} item>
                                    {!((currentIndexPage !== -1) && currentIndexPage + 1 == dataMenu.length) &&
                                        <Button className={classes?.btnNext} onClick={()=>handleGetContent(dataMenu[currentIndexPage + 1]?.id, dataMenu[currentIndexPage + 1]?.title,dataMenu[currentIndexPage + 1]?.video_links)}>
                                            <img src={arrowNext} style={{right:20,position:'absolute'}}/>
                                            <p className={classes?.nextText}>Sau</p>
                                            <Typography className={classes?.txtTitle}>{dataMenu[currentIndexPage + 1]?.title}</Typography>
                                        </Button>
                                    }
                                </Grid>
                            </Grid>
                        </Box>
                    }
            </main>
        </div >
    );
}

export default compose(withRouter)(HelpOnlineContainer);
