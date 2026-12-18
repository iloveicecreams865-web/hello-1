import React from 'react';
import { useCutoutAvatar } from '../utils/cutout';

interface CutoutImgProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  src: string;
}

export const CutoutImg: React.FC<CutoutImgProps> = ({ src, alt = '', className = '', ...rest }) => {
  const cutoutSrc = useCutoutAvatar(src);
  const adjustedClassName =
    src.includes('batter_guy') && className.includes('object-top')
      ? className.replace(/\bobject-top\b/g, 'object-[50%_38%]')
      : className;
  return <img src={cutoutSrc} alt={alt} referrerPolicy="no-referrer" className={adjustedClassName} {...rest} />;
};
