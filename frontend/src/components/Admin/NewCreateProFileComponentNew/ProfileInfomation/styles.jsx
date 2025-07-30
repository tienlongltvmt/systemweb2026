import { makeStyles } from '@material-ui/core/styles';
import { colors } from '@constants/colors';
import FONT_CONST from '@constants/fontSize';

export default makeStyles((theme) => ({
  root: {
    display: 'flex',
    flexDirection: 'column',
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
      marginBottom:24,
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
      marginBottom:24,
    }
  },
  boxSelectDateLine:{
    "& .MuiTypography-root":{
      marginBottom:0,
    }
  }
}));
