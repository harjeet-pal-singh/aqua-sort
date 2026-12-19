import React from 'react';
import Svg, { Circle, Ellipse, Line, Path, Polygon, Rect } from 'react-native-svg';
import { ObjectPattern } from '../game/types';
import { colors } from '../theme/colors';

type Props = {
  assetKey: string;
  color?: string;
  pattern?: ObjectPattern;
  size?: number;
  scale?: 'sm' | 'md' | 'lg';
};

export const ObjectIllustration: React.FC<Props> = ({
  assetKey,
  color = colors.primary,
  pattern,
  size = 44,
  scale = 'md',
}) => {
  const scaleFactor = scale === 'sm' ? 0.78 : scale === 'lg' ? 1.15 : 1;
  const s = Math.round(size * scaleFactor);

  const renderShape = () => {
    switch (assetKey) {
      case 'pencil':
        return (
          <>
            <Rect x="18" y="10" width="12" height="28" rx="3" fill={color} />
            <Polygon points="18,38 30,38 24,46" fill="#F2D2B6" />
            <Polygon points="22,43 26,43 24,46" fill={colors.text} />
            <Rect x="18" y="6" width="12" height="6" rx="2" fill={colors.secondary} />
          </>
        );
      case 'cup':
        return (
          <>
            <Path d="M12 14 H36 L33 42 H15 Z" fill={color} opacity={0.9} />
            <Ellipse cx="24" cy="14" rx="12" ry="3.5" fill="#FFFFFF" opacity={0.45} />
          </>
        );
      case 'book':
        return (
          <>
            <Rect x="11" y="8" width="26" height="32" rx="4" fill={color} />
            <Rect x="15" y="8" width="4" height="32" fill="#FFFFFF" opacity={0.3} />
            <Rect x="21" y="14" width="12" height="4" rx="2" fill="#FFFFFF" opacity={0.7} />
          </>
        );
      case 'paper':
        return (
          <>
            <Rect x="11" y="8" width="26" height="32" rx="3" fill="#FFFFFF" stroke={color} strokeWidth="2.5" />
            <Line x1="16" y1="16" x2="32" y2="16" stroke={color} strokeWidth="2" strokeLinecap="round" />
            <Line x1="16" y1="23" x2="32" y2="23" stroke={color} strokeWidth="2" strokeLinecap="round" />
            <Line x1="16" y1="30" x2="26" y2="30" stroke={color} strokeWidth="2" strokeLinecap="round" />
          </>
        );
      case 'mug':
        return (
          <>
            <Rect x="12" y="14" width="20" height="24" rx="4" fill={color} />
            <Path d="M32 18 H36 C39 18 39 30 36 30 H32" fill="none" stroke={color} strokeWidth="3.5" />
            <Ellipse cx="22" cy="14" rx="10" ry="3" fill="#FFFFFF" opacity={0.4} />
          </>
        );
      case 'clip':
        return (
          <Path
            d="M18 34 V16 C18 11 30 11 30 16 V32 C30 36 22 36 22 32 V18"
            fill="none"
            stroke={color}
            strokeWidth="3.2"
            strokeLinecap="round"
          />
        );
      case 'lamp':
        return (
          <>
            <Polygon points="14,22 34,22 29,10 19,10" fill={color} />
            <Line x1="24" y1="22" x2="24" y2="37" stroke={colors.text} strokeWidth="3" />
            <Rect x="15" y="36" width="18" height="5" rx="2.5" fill={colors.text} />
          </>
        );
      case 'ruler':
        return (
          <>
            <Rect x="8" y="18" width="32" height="12" rx="2" fill={color} />
            <Line x1="14" y1="18" x2="14" y2="23" stroke="#FFFFFF" strokeWidth="2" />
            <Line x1="20" y1="18" x2="20" y2="25" stroke="#FFFFFF" strokeWidth="2" />
            <Line x1="26" y1="18" x2="26" y2="23" stroke="#FFFFFF" strokeWidth="2" />
            <Line x1="32" y1="18" x2="32" y2="25" stroke="#FFFFFF" strokeWidth="2" />
          </>
        );
      case 'eraser':
        return (
          <>
            <Rect x="10" y="15" width="28" height="18" rx="4" fill={color} />
            <Rect x="10" y="15" width="12" height="18" rx="4" fill="#FFFFFF" opacity={0.45} />
          </>
        );
      case 'tape':
        return (
          <>
            <Circle cx="24" cy="24" r="14" fill={color} />
            <Circle cx="24" cy="24" r="6" fill={colors.surface} />
          </>
        );
      case 'jar':
      case 'canister':
        return (
          <>
            <Rect x="14" y="14" width="20" height="26" rx="5" fill={color} />
            <Rect x="12" y="10" width="24" height="6" rx="2" fill={colors.text} opacity={0.75} />
            <Rect x="18" y="21" width="12" height="10" rx="2" fill="#FFFFFF" opacity={0.65} />
          </>
        );
      case 'packet':
        return (
          <>
            <Rect x="12" y="10" width="24" height="28" rx="3" fill={color} />
            <Rect x="16" y="17" width="16" height="12" rx="2" fill="#FFFFFF" opacity={0.7} />
          </>
        );
      case 'bottle':
        return (
          <>
            <Rect x="19" y="7" width="10" height="7" rx="2" fill={colors.text} opacity={0.75} />
            <Rect x="15" y="14" width="18" height="26" rx="6" fill={color} />
            <Rect x="18" y="22" width="12" height="10" rx="2" fill="#FFFFFF" opacity={0.6} />
          </>
        );
      case 'apple':
        return (
          <>
            <Circle cx="24" cy="27" r="13" fill={color} />
            <Path d="M24 14 C24 9 29 8 31 11 C29 14 26 15 24 14 Z" fill={colors.success} />
            <Line x1="24" y1="10" x2="24" y2="15" stroke="#6B4423" strokeWidth="2.5" />
          </>
        );
      case 'banana':
        return (
          <Path
            d="M12 31 C16 38 30 37 36 20 C37 16 35 12 33 12 C32 18 26 28 14 28 C12 28 11 29 12 31 Z"
            fill={color}
          />
        );
      case 'spoon':
        return (
          <>
            <Ellipse cx="24" cy="15" rx="7" ry="9" fill={color} />
            <Rect x="22" y="23" width="4" height="18" rx="2" fill={color} />
          </>
        );
      case 'spatula':
        return (
          <>
            <Rect x="16" y="8" width="16" height="14" rx="3" fill={color} />
            <Rect x="22" y="22" width="4" height="19" rx="2" fill={colors.text} opacity={0.8} />
          </>
        );
      case 'bowl':
        return (
          <>
            <Path d="M10 21 H38 C38 34 32 39 24 39 C16 39 10 34 10 21 Z" fill={color} />
            <Ellipse cx="24" cy="21" rx="14" ry="3.5" fill="#FFFFFF" opacity={0.4} />
          </>
        );
      case 'towel':
        return (
          <>
            <Rect x="14" y="10" width="20" height="28" rx="4" fill={color} />
            <Line x1="14" y1="30" x2="34" y2="30" stroke="#FFFFFF" strokeWidth="3" opacity={0.7} />
          </>
        );
      case 'sock':
        return (
          <Path
            d="M18 10 H28 V28 L35 33 C37 35 35 40 30 39 L19 34 C17 33 18 30 18 28 Z"
            fill={color}
          />
        );
      case 'clock':
        return (
          <>
            <Circle cx="24" cy="25" r="14" fill={color} />
            <Circle cx="24" cy="25" r="10.5" fill="#FFFFFF" />
            <Line x1="24" y1="25" x2="24" y2="18" stroke={colors.text} strokeWidth="2.2" strokeLinecap="round" />
            <Line x1="24" y1="25" x2="29" y2="25" stroke={colors.secondary} strokeWidth="2.2" strokeLinecap="round" />
          </>
        );
      case 'plant':
        return (
          <>
            <Path d="M16 28 H32 L30 40 H18 Z" fill={colors.secondary} />
            <Path d="M24 28 C16 22 14 14 20 11 C23 15 24 21 24 28 Z" fill={color} />
            <Path d="M24 28 C32 22 34 14 28 11 C25 15 24 21 24 28 Z" fill={color} />
          </>
        );
      case 'shirt':
        return (
          <Path
            d="M16 12 L20 10 H28 L32 12 L38 18 L34 23 L31 21 V38 H17 V21 L14 23 L10 18 Z"
            fill={color}
          />
        );
      case 'glasses':
        return (
          <>
            <Circle cx="16" cy="25" r="7" fill="none" stroke={color} strokeWidth="3" />
            <Circle cx="32" cy="25" r="7" fill="none" stroke={color} strokeWidth="3" />
            <Line x1="23" y1="25" x2="25" y2="25" stroke={color} strokeWidth="3" />
          </>
        );
      case 'passport':
        return (
          <>
            <Rect x="13" y="8" width="22" height="32" rx="3" fill={color} />
            <Circle cx="24" cy="21" r="5" fill="none" stroke={colors.accent} strokeWidth="2" />
            <Line x1="18" y1="31" x2="30" y2="31" stroke={colors.accent} strokeWidth="2" />
          </>
        );
      case 'camera':
        return (
          <>
            <Rect x="9" y="15" width="30" height="22" rx="4" fill={color} />
            <Rect x="18" y="11" width="12" height="5" rx="2" fill={color} />
            <Circle cx="24" cy="26" r="6.5" fill="#FFFFFF" />
            <Circle cx="24" cy="26" r="3.5" fill={colors.text} />
          </>
        );
      case 'charger':
        return (
          <>
            <Rect x="16" y="16" width="16" height="16" rx="4" fill={color} />
            <Line x1="20" y1="10" x2="20" y2="16" stroke={colors.text} strokeWidth="3" strokeLinecap="round" />
            <Line x1="28" y1="10" x2="28" y2="16" stroke={colors.text} strokeWidth="3" strokeLinecap="round" />
            <Line x1="24" y1="32" x2="24" y2="41" stroke={color} strokeWidth="3" strokeLinecap="round" />
          </>
        );
      case 'brush':
        return (
          <>
            <Rect x="21" y="20" width="6" height="20" rx="3" fill={color} />
            <Ellipse cx="24" cy="15" rx="8" ry="8" fill={color} opacity={0.85} />
          </>
        );
      case 'headphones':
        return (
          <>
            <Path d="M12 27 V22 C12 14 36 14 36 22 V27" fill="none" stroke={color} strokeWidth="4" />
            <Rect x="9" y="24" width="7" height="12" rx="3" fill={color} />
            <Rect x="32" y="24" width="7" height="12" rx="3" fill={color} />
          </>
        );
      case 'star':
        return (
          <Polygon
            points="24,8 28.5,18 39,19.5 31.5,27 33,38 24,33 15,38 16.5,27 9,19.5 19.5,18"
            fill={color}
          />
        );
      case 'shell':
        return (
          <Path
            d="M10 28 C10 15 38 15 38 28 C38 34 31 38 24 38 C17 38 10 34 10 28 Z"
            fill={color}
          />
        );
      case 'wateringCan':
        return (
          <>
            <Rect x="15" y="18" width="18" height="18" rx="4" fill={color} />
            <Path d="M33 26 L41 18" stroke={color} strokeWidth="4" strokeLinecap="round" />
            <Path d="M15 20 C10 20 10 32 15 32" fill="none" stroke={color} strokeWidth="3" />
          </>
        );
      case 'trowel':
        return (
          <>
            <Polygon points="17,22 31,22 24,8" fill={color} />
            <Rect x="22" y="22" width="4" height="17" rx="2" fill={colors.text} opacity={0.8} />
          </>
        );
      case 'pot':
        return (
          <>
            <Path d="M14 16 H34 L31 39 H17 Z" fill={color} />
            <Rect x="12" y="13" width="24" height="5" rx="2" fill={color} />
          </>
        );
      case 'flower':
        return (
          <>
            <Circle cx="24" cy="14" r="5" fill={color} />
            <Circle cx="33" cy="22" r="5" fill={color} />
            <Circle cx="29" cy="32" r="5" fill={color} />
            <Circle cx="19" cy="32" r="5" fill={color} />
            <Circle cx="15" cy="22" r="5" fill={color} />
            <Circle cx="24" cy="23" r="5" fill={colors.accent} />
          </>
        );
      case 'bulb':
        return (
          <>
            <Circle cx="24" cy="28" r="10" fill={color} />
            <Polygon points="19,20 29,20 24,9" fill={colors.success} />
          </>
        );
      case 'ribbon':
        return (
          <>
            <Circle cx="17" cy="20" r="6" fill="none" stroke={color} strokeWidth="3.5" />
            <Circle cx="31" cy="20" r="6" fill="none" stroke={color} strokeWidth="3.5" />
            <Path d="M22 24 L16 38 M26 24 L32 38" stroke={color} strokeWidth="3.5" strokeLinecap="round" />
          </>
        );
      case 'button':
        return (
          <>
            <Circle cx="24" cy="24" r="13" fill={color} />
            <Circle cx="20" cy="20" r="2" fill="#FFFFFF" />
            <Circle cx="28" cy="20" r="2" fill="#FFFFFF" />
            <Circle cx="20" cy="28" r="2" fill="#FFFFFF" />
            <Circle cx="28" cy="28" r="2" fill="#FFFFFF" />
          </>
        );
      default:
        return <Circle cx="24" cy="24" r="13" fill={color} />;
    }
  };

  const renderPatternCue = () => {
    if (!pattern || pattern === 'solid') return null;
    if (pattern === 'striped') {
      return (
        <Line x1="16" y1="24" x2="32" y2="24" stroke="#FFFFFF" strokeWidth="2.5" opacity={0.85} />
      );
    }
    if (pattern === 'dotted') {
      return (
        <>
          <Circle cx="21" cy="22" r="2" fill="#FFFFFF" opacity={0.9} />
          <Circle cx="27" cy="27" r="2" fill="#FFFFFF" opacity={0.9} />
        </>
      );
    }
    if (pattern === 'star') {
      return <Polygon points="24,18 25.5,22 29.5,22 26.2,24.5 27.5,28.5 24,26 20.5,28.5 21.8,24.5 18.5,22 22.5,22" fill="#FFFFFF" opacity={0.9} />;
    }
    return null;
  };

  return (
    <Svg width={s} height={s} viewBox="0 0 48 48">
      {renderShape()}
      {renderPatternCue()}
    </Svg>
  );
};
