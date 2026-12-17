# 厦园飞车 · XMU Kart

开着卡丁车绕思明芙蓉湖漂移，或在翔安博学路上冲刺。选奶娃或奶龙，和五辆电脑控制的赛车同场比拼。

**[直接在线玩](https://pei711.github.io/xmu-kart/)**　·　**[下载离线版 HTML（约 10 MB）](https://github.com/pei711/xmu-kart/releases/latest/download/xmu-kart.html)**

在线版用浏览器打开就能玩。想离线玩，下载后双击 `xmu-kart.html`，用支持 WebGL 2 的 Chrome 或 Edge 打开即可。

点击头像选择车手，点击左右箭头切换校区。奶娃转向更灵活，奶龙直道极速更高。

| 思明校区 · 芙蓉湖环线 | 翔安校区 · 德旺长环 |
| :---: | :---: |
| ![奶娃在思明芙蓉湖畔捧腹大笑](docs/images/siming.png) | ![奶龙在翔安校区挥手打招呼](docs/images/xiangan.png) |

## 操作

| 按键 | 动作 |
| --- | --- |
| W / ↑、S / ↓ | 加速、刹车 |
| A / ←、D / → | 左转、右转 |
| 空格 | 入弯时配合方向键漂移，蓄力条变蓝或橙后松开加速 |
| E | 使用道具 |
| C | 切换追车、高位、后轮视角 |
| M、Esc | 开关声音、暂停 |

比赛有方向辅助。贴近前车能获得尾流加速，撞上问号箱可以收集道具。每条赛道的最好成绩会保存在当前浏览器中。

## 赛道

- 思明校区的芙蓉湖环线约 829 米，每场 3 圈。沿芙蓉湖东岸向北，转向湖心岛附近，经过嘉庚楼群、科学艺术中心和三家村附近返回。
- 翔安校区的德旺长环约 1970 米，每场 2 圈。从湖间通道经博学路、群贤南路、德旺图书馆、凌云路、芙蓉路回到起点。
- 使用公开地图路网、楼体轮廓和湖岸坐标。比赛路线为多段车行路和步道拼成的游戏闭环，有加宽、圆角和部分建筑退让。建筑立面、天空、树木、路牌和石板起伏为美术重建，未实地测量。两图全程使用起伏的花岗岩板，物理采样与路面网格共用高度函数。请勿将赛道用作导航。

## 修改与构建

使用 Node.js 和 npm。首次运行 npm ci 安装依赖，然后运行 `npm run build`。根目录的 `index.html` 是构建模板，生成的 `厦园飞车.html` 和 `docs/index.html` 分别用于离线游玩和 GitHub Pages。发布新版时，将离线文件以 `xmu-kart.html` 的文件名附在最新的 GitHub Release 中。npm test 在装有 Chrome 的机器上执行线路占用检测、浏览器交互和加速模拟完赛检查，测试使用临时浏览器配置，生成若干截图。test.cjs 可以单独生成更多视角截图。

- engine.js 与 map.json 管理坐标与路径，world.js 管理校园及光照。
- paving.js、track.js 管理石板、标线和道具位置，race.js 管理输入、悬挂、对手和计圈。
- drivers.js 根据五张参考图生成车手模型和表情动作，kart.js 负责车辆与驾驶姿态。停留在选车画面可看到奶娃捧腹笑、奶龙抬手和吐舌。角色权利归相应权利人。
- main.js、index.html 和 audio.js 负责游戏流程、界面、视角与声音。

## 数据和素材

- 地图数据 © OpenStreetMap contributors，https://www.openstreetmap.org/copyright 。map.json 中的衍生地理数据按 ODbL 1.0 提供，https://opendatacommons.org/licenses/odbl/1-0/ 。坐标为东、南方向局部米制近似值，思明原点 118.097°E 24.437°N，翔安原点 118.311°E 24.610°N。经度系数 101320，纬度系数 111000。数组按思明、翔安排序。path 为路线控制点，lake 为湖岸，roads 为背景路网，buildings 为建筑轮廓和楼层参考值。
- 思明地图参考 https://ucmsr.xmu.edu.cn/download/2faa6e2e0476eff53c076b34d3e5a272.pdf#page=30
- 嘉庚楼群参考 https://arch.xmu.edu.cn/info/1013/12943.htm
- 校园照片参考 https://ctld.xmu.edu.cn/xiamendaxuejiaoyujiaoxuefazhanpeixunzhinan.pdf#page=29
- 翔安平面图 https://libx.xmu.edu.cn/bggk/xaxqpmt.htm
- 德旺图书馆参考 https://news.xmu.edu.cn/info/1025/534322.htm
- 花岗岩漫反射与法线图来自 Poly Haven，Granite Tile 04，CC0，https://polyhaven.com/a/granite_tile_04
- 天空来自 Poly Haven，Kloofendal 48d Partly Cloudy (Pure Sky)，CC0，https://polyhaven.com/a/kloofendal_48d_partly_cloudy_puresky
- Three.js 使用 MIT 许可，见 THREE-LICENSE.txt。
