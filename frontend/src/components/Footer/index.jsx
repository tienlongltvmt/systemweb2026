import React from 'react'
import useStyles from './styles'
import icons from '@assets/icon';

function Footer() {
  const classes = useStyles();
  return (
    <div className={classes.footer}>
      <p className={classes.footerText}>Copyright © 2025 by<span className={classes.footerTextLink}> MyEWG</span></p>
      <div className={classes.footerListIcon}>
        <img src={icons.iconFacebookOutlineBlue} width={30} height={30} />
        <img src={icons.iconYoutubeOutlineGray} width={30} height={30} />
        <img src={icons.iconTiktokOutlineGray} width={30} height={30} />
      </div>
    </div>
  )
}

export default Footer;