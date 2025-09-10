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
      borderRadius: '50%',     // tròn như thiết kế
      objectFit: 'cover',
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
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  height: 36,                  // H = 36px
  padding: '8px 28px',         // padding theo Figma
  width: '100%',               // khớp W 100% của khung 211px
  gap: 8,
  borderRadius: 20,            // bo góc 20
  background: '#005FAF',       // Fill-Button
  color: '#FFF',
  border: '1px solid transparent',
  cursor: 'pointer',
  transition: 'background .15s ease, transform .05s ease',
  '&:hover': { background: '#0A66C2' },
  '&:active': { transform: 'translateY(1px)' },
  '& svg': { width: 20, height: 20, flexShrink: 0 }, // icon 20px
},
buttonGrey: {
  composes: '$button',
  background: '#CCCCCC',
  color: '#151515',
  '&:hover': { background: '#BDBDBD' },
},
actions: {
  display: 'grid',
  gridTemplateColumns: '1fr 1fr', // mỗi nút chiếm 1/2
  gap: 8,
  width: '100%',
},
buttonBase: {
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  height: 36,
  padding: '8px 28px',
  width: '100%',
  gap: 8,
  borderRadius: 20,
  border: '1px solid transparent',
  cursor: 'pointer',
  transition: 'background .15s ease, transform .05s ease',
  '&:active': { transform: 'translateY(1px)' },
  '& svg': { width: 20, height: 20, flexShrink: 0 },
},
buttonPrimary: {
  background: '#005FAF',
  color: '#FFF',
  '&:hover': { background: '#0A66C2' },
},
buttonSecondary: {
  background: '#CCCCCC',
  color: '#151515',
  '&:hover': { background: '#BDBDBD' },
},


P14Medium: {
  color: '#FFF',
  fontFamily: 'Inter, sans-serif',
  fontSize: 14,
  fontWeight: 500,
  lineHeight: '20px',          // text line-height nhỏ gọn (Small)
  whiteSpace: 'nowrap',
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