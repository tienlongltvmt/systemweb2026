import React, { useState, useEffect, memo, Fragment } from 'react';
import { Typography, Grid, Box } from '@material-ui/core';
import useStyles from './styles';
import { useSelector } from 'react-redux';
import { renderModelByKey } from '@commons/utils';
import * as _ from 'lodash';
import { useForm } from 'react-hook-form';
import SearchButton from '@helpers/GroupButton/SearchButton';
import ArrowRightAltIcon from '@material-ui/icons/ArrowRightAlt';
import DOMPurify from 'dompurify';

const HeaderComponent = (props) => {
  const classes = useStyles();

  const concatStringByTags = (string, tags) => {
    const tagLowCase = tags.toLowerCase();
    switch (tagLowCase) {
      case 'p':
      case 'strong':
      case 'em':
      case 'li':
      case 'ul':
      case 'p':
      case 'pre':
        return `${string}</${tagLowCase}>`;

      default:
        return string;
    }
  };

  const createMarkup = (string) => {
    if (string && typeof string === 'string' && string.length > 200) {
      let stringTmp = string.toString().slice(0, 200) + '...';
      var temp = document.createElement('div');
      temp.innerHTML = stringTmp;
      let all = temp.getElementsByTagName('*');
      let tags = [];
      for (var i = 0, max = all.length; i < max; i++) {
        let tagName = all[i].tagName;
        const indexTags = tags.findIndex((item) => item?.tags == tagName);
        if (indexTags == -1) {
          tags.unshift({
            tags: tagName,
            count: 1,
          });
        } else {
          tags[indexTags].count += 1;
        }
      }
      tags &&
        tags.length > 0 &&
        tags.map((item) => {
          if (Math.floor(item?.count % 2) !== 0) {
            return (stringTmp = concatStringByTags(stringTmp, item?.tags));
          }
        });
      return {
        __html: stringTmp,
      };
    }
    return {
      __html: string,
    };
  };


  const [isLoadMore, setIsLoadMore] = useState(false);
  const processWork = useSelector((state) => state?.work?.dataWorkDetail);
  const contentRichText = processWork &&  processWork?.request_text ? processWork?.request_text : '';
  const handleLoadMore = () =>{
    setIsLoadMore(!isLoadMore)
  }
  return (
    <div className={classes.headerContainer}>
      <Grid
        item
        container
        style={{
          display: 'flex',
          flexDirection: 'column',
          width: '100%',
          paddingBottom: 14,
        }}
      >
        <Box>
          <Typography
            className={classes.headerSearchTitle}
            style={{
              margin: 0,
              fontStyle: 'bold',
              fontSize: 24,
              lineHeight: '29px',
            }}
          >
           {processWork?.name_request ? processWork?.name_request  : ''}
          </Typography>
        </Box>
        <Box className={classes.boxSteps}>
          {listStep.map((item, index) => {
            return (
              <Fragment key={index}>
                <Typography className={classes.titleStep} style={index !== listStep.length - 1 ? { opacity: '0.7' } : {}}>
                  {item}
                </Typography>
                {index !== listStep.length - 1 && (
                  <ArrowRightAltIcon className={classes.iconStep} style={index !== listStep.length - 1 ? { opacity: '0.7' } : {}} />
                )}
              </Fragment>
            );
          })}
        </Box>
        {/* fix bug xss */}
        <Box className={classes.boxContent}>
          <Typography className={classes.contentTitle}>Nội dung trình</Typography>
          <Box className={classes.contentText} component="div">
          {String(contentRichText) &&
          contentRichText?.length > 200 &&
          !isLoadMore ? (
            <>
              <div
                className={classes?.richText}
                dangerouslySetInnerHTML={createMarkup(DOMPurify.sanitize(contentRichText))}
              />
              <span
                className={classes.oneMore}
                onClick={() => handleLoadMore()}
              >
                Xem Thêm
              </span>
            </>
          ) : isLoadMore && contentRichText?.length > 200 ? (
            <Typography className={classes.subText}>
              <div
                className={classes?.richText}
                dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(contentRichText) }}
                style={{ marginBottom: 10 }}
              ></div>
              <span
                className={classes.oneMore}
                onClick={() => handleLoadMore()}
              >
                Thu gọn
              </span>
            </Typography>
          ) : String(contentRichText) !== '' ? (
            <div
              className={classes?.richText}
              dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(contentRichText) }}
            />
          ) : null}
          </Box>
        </Box>
      </Grid>
    </div>
  );
};

export default HeaderComponent;

const listStep = ['Bắt đầu', 'Thẩm định', 'Phê duyệt'];
