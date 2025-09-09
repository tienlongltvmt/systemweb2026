import { makeStyles } from '@material-ui/core/styles';
import { colors } from '@constants/colors';
import FONT_CONST from '@constants/fontSize';

export default makeStyles((theme) => ({
  root: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px 10px',
    marginTop: 16
    // paddingTop: 40,

  },
  boxContainerRow: {
    display: 'flex',
    justifyContent: 'space-between',
    paddingBottom: 20,
    borderBottom: '1px dashed #E3E3E3',
  },
  containerItem: {
    display: 'flex',
    flexDirection: 'column',
    gap: 6,
    width: '33%',
  },
  titleItem: {
    flexBasis: '45%',
    fontWeight: 400,
    fontSize: '14px',
    lineHeight: '150%',
    letterSpacing: '0px',
    color: colors.brandThirdC900,
  },
  valueItem: {
    flexBasis: '55%',
    fontWeight: 400,
    fontSize: '16px',
    lineHeight: '150%',
    letterSpacing: '0px',
    color: colors.systemBlack,
  },
  heading: {
    fontWeight: 500,
    fontSize: '18px',
    lineHeight: '21px',
    color: '#292D32',
    ...FONT_CONST,
  },
  listInfomation: {
    display: 'flex',
    flexWrap: 'nowrap',
    "& .MuiGrid-root": {
      paddingRight: 24,
    }
  },
  listAttributes: {
    display: 'flex',
  }, GridFiled: {
    '& .MuiTypography-root': {
      margin: 0
    }
  },
  listInfomationAttributes: {
    display: 'flex',
    flexWrap: 'wrap',
    "& .MuiGrid-root": {
      paddingRight: 24,
      marginBottom: 24,
    }
  },
  listProjectInfo: {
    display: 'flex',
    flexWrap: 'wrap',
    "& .MuiGrid-root": {
      paddingRight: 24,
    }
  },
  profileInfor: {
    paddingBottom: 8,
    fontWeight: 500,
    lineHeight: 20,
  },
  contentInput: {
    width: '100%',
    padding: '0px 8px',
    border: '1px solid',
    borderColor: colors.borderGray,
    backgroundColor: colors.white,
    borderRadius: 5,
    minHeight: 32,
    height: 32,
    color: 'inherit',
    fontSize: 14,
    '& .MuiInputBase-root': {
      minHeight: 32,
      color: 'inherit',
    }
  },
  contentInputError: {
    borderColor: colors.pink,
    width: '100%',
    padding: '0px 8px',
    border: '1px solid',
    borderRadius: 5,
    backgroundColor: colors.white,
    height: 32,
    minHeight: 32,
    fontSize: 14,
    '& .MuiInputBase-root': {
      minHeight: 37,
      color: 'inherit',
    }
  },
  contentInputDisable: {
    width: '100%',
    padding: '0px 8px',
    border: '1px solid',
    borderColor: colors.borderGray,
    backgroundColor: colors.smokeWhite,
    borderRadius: 5,
    height: 32,
    minHeight: 32,
    fontSize: 14,
    color: 'inherit',
    '& .MuiInputBase-root': {
      minHeight: 32,
      color: 'inherit',
    }
  },
  boxTooltips: {
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
    padding: "12px 8px",
    background: "#FFFFFF",
  },
  boxPhone: {
    display: 'flex', alignItems: 'center',
    marginBottom: 6,
    gap: 4
  },
  tooltipsTitle: {
    fontFamily: 'Roboto',
    fontStyle: "normal",
    fontWeight: 500,
    fontSize: 14,
    lineHeight: "20px",
    textAlign: "center",
    color: "#222222",
  },
  iconTooltips: {
    width: 20,
    height: 20,
  }
}));
