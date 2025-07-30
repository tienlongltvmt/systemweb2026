import { makeStyles } from '@material-ui/core/styles';
import { colors } from '@constants/colors';
import FONT_CONST from '@constants/fontSize';

export default makeStyles((theme) => ({
  root: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px 10px',
    // paddingTop: 40,
   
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
    "& .MuiGrid-root":{
      paddingRight:24,
    }
  },
  listAttributes:{
    display: 'flex',
  },GridFiled:{
    '& .MuiTypography-root':{
      margin:0
    }
  },
  listInfomationAttributes:{
    display: 'flex',
    flexWrap: 'wrap',
    "& .MuiGrid-root":{
      paddingRight:24,
      marginBottom:24,
    }
  },
  listProjectInfo:{
    display: 'flex',
    flexWrap: 'wrap',
    "& .MuiGrid-root":{
      paddingRight:24,
    }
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
}));
