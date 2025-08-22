import { makeStyles } from '@material-ui/core/styles';
import { colors } from '@constants/colors';

export default makeStyles((theme) => ({
    root: {
        padding: '0px 20px'
    },
    titlePage: {
        fontFamily: 'Inter, sans-serif',
        fontWeight: 600,
        fontSize: 24,
        color: '#000000',
        marginBottom: '24px',
        lineHeight: '120%',
    },
    img: {
      width: 120,
      height: 120,
    },
    contentPage: {
        padding: '45px 25px 0px 18px'
    },
    groupFlex: {
        display: 'flex',
        marginBottom: 15
    },
    boxLeft: {
        width: 110
    },
    boxRight: {
        marginLeft: 60,
        border: '1px solid #CCCCCC',
        borderRadius: 5,
        height: 40,
        width: 539,
        background: '#F5F5F5'
    },
    contentBoxLeft: {
        paddingTop: 10,
        fontSize: 16,
        color: '#000000'
    },
    contentBoxRight: {
        paddingLeft: 20,
        top: '20%',
        paddingTop: 10,
        fontSize: 14,
        fontWeight: 400,
        color: '#666666'
    },


    content: {
    display: 'flex',
    flexDirection: 'column',
    gap: '24px',
  },

  infoContainer: {
    width: '100%',
    display: 'flex',
    gap: '41px',
  },

  info: {
    display: 'flex',
    flexDirection: 'column',
    width: '966px',
    height: '293px'
  },

  P14: {
    color: '#64768B',
    fontFamily: 'Inter, sans-serif',
    fontSize: '14px',
    fontStyle: 'normal',
    fontWeight: 400,
    lineHeight: '150%',
  },

  P16: {
    color: '#151515',
    fontFamily: 'Inter, sans-serif',
    fontSize: '16px',
    fontStyle: 'normal',
    fontWeight: 400,
    lineHeight: '150%',
  },

  avatar: {
    display: 'flex',
    padding: '32px 16px',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '12px',
    alignSelf: 'stretch',
    borderRadius: '24px',
    background: '#F6F6F6',
    width: '291px',
  },

  P12: {
    color: '#7C8694',
    fontFamily: 'Inter, sans-serif',
    fontSize: '12px',
    fontStyle: 'normal',
    fontWeight: 400,
    lineHeight: '150%', // 18px
  },

  button: {
    display: 'flex',
    height: '36px',
    padding: '8px 28px',
    justifyContent: 'center',
    alignItems: 'center',
    gap: '8px',
    alignSelf: 'stretch',
    borderRadius: '50px',
    background: '#005FAF',
  },

  P14Medium: {
    color: '#FFF',
    textAlign: 'right',
    fontFamily: 'Inter, sans-serif',
    fontSize: '14px',
    fontStyle: 'normal',
    fontWeight: 500,
    lineHeight: '150%', // 21px
  },

  infoGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: '20px',
    flex: 1,
  },

  infoCard: {
    display: 'flex',
    flexDirection: 'column',
    gap: '6px',
  },

  avatarDescription: {
    display: 'flex',
    flexDirection: 'column',
    gap: '4px',
  },

  desktopContent: {
    display: 'flex',
    gap: '20px',
  },

  mobileContent: {
    display: 'none',
  },

  heading5: {
    fontFamily: 'Inter, sans-serif',
    lineHeight: '140%',
    fontSize: '18px',
    fontStyle: 'normal',
    fontWeight: 600,
    lineHeight: '140%',
    margin: 0
  },

  '@media (max-width: 768px)': {
    info: {
        width: 'unset'
    },

    img: {
      width: 100,
      height: 100,
    },

    infoContainer: {
      display: 'flex',
      flexDirection: 'column-reverse',
      gap: 24,
    },

    avatar: {
      width: '100%',
    },

    infoGroup: {
      flex: 1,
    },

    mobileContent: {
      display: 'flex',
      gap: '20px',
    },

    desktopContent: {
      display: 'none',
    },
  },


}));