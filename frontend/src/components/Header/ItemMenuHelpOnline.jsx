import React, { useState } from "react";
import StyledTreeItem from "@helpers/StyledTreeItem/index.jsx";
import StyledTreeViewFather from "@helpers/StyledTreeViewFather/index.jsx";
import clsx from 'clsx';
import {
    ListItem, ListItemText
  } from "@material-ui/core"

const ItemMenuHelpOnline = (props) => {
    const {item, handleGetContent, classes, isActive, selected, isSearch, setUrlVideo} = props; 
    const [isOpen,setIsOpen] = useState(false);

    const renderMenuHelper = 
    isSearch ? (
        <div
                className={clsx(classes.buttonText, { [classes.buttonTextLight]: isActive })}
                onClick={() => {
                    handleGetContent(item.id, item.title, item.video_links)
                    setUrlVideo(item.video_links)
                }}
            >
                <ListItem button id={item.id}
                    className={classes.listItemStyles}
                    style={{ backgroundColor: selected === item?.id ? 'rgba(255, 194, 14, 0.2)' : 'transparent'}}
                >
                    <ListItemText primary={item.title} className={classes.ButtonHeader} />
                </ListItem>
            </div>
    ) :
     !item.subpages?.length ? 
        (
          <div
                className={clsx(classes.buttonText, { [classes.buttonTextLight]: isActive })}
                onClick={() => {
                    handleGetContent(item.id, item.title,item.video_links)
                    setUrlVideo(item.video_links)
                }}
            >
                <ListItem button id={item.id}
                    className={classes.listItemStyles2}
                    style={{ backgroundColor: selected === item?.id ? 'rgba(255, 194, 14, 0.2)' : 'transparent'}}
                >
                    <ListItemText primary={item.title} className={classes.ButtonHeader}/>

                </ListItem>
            </div>
        )
        :  (
                <StyledTreeViewFather
                    nodeId={item.id}
                    icon={isActive}
                    // key={item.id}
                    onClick={() => {handleGetContent(item.id, item.title, item.video_links);setUrlVideo(item.video_links); setIsOpen(!isOpen)}}
                    // srcLight={iconLight}
                    // srcDark={iconDark}
                    menuHelp={true}
                    iconHelp={isOpen}
                    text={item.title}

                >
                    {item.subpages.map((e,i) => (
                            <StyledTreeItem
                                pathName={e?.title}
                                primary={e?.title}
                                lightText={selected === e?.id}   
                                _blank={true}
                                onClick={() => {
                                    handleGetContent(e.id, e.title, e.video_links)
                                    setUrlVideo(e.video_links)
                                }}
                                lastItem={i === item.subpages.length - 1}
                                firstItem={i === 0}
                            />
                        ))
                    }
                </StyledTreeViewFather>
            )

            return renderMenuHelper;
}

export default ItemMenuHelpOnline;