# 厦园飞车 · XMU Kart

沿思明芙蓉湖漂移，骑车爬上凌云路，或者在翔安校区的长直道上冲刺。六位车手同场比赛，每场由你操控一位，电脑操控其余五位。

**[直接在线玩](https://pei711.github.io/xmu-kart/)**　·　**[下载离线版 HTML（约 10 MB）](https://github.com/pei711/xmu-kart/releases/latest/download/xmu-kart.html)**

点击头像选车手，用左右箭头换赛道，再选载具。手机建议横屏，用底部按键控车，点道具图标使用。电脑离线玩时，下载后双击 `xmu-kart.html`，用支持 WebGL 2 的 Chrome 或 Edge 打开。

## 车手与专属配色

| 奶娃 · 07 · 弯道型 | 奶龙 · 09 · 速度型 |
| :---: | :---: |
| ![奶娃驾驶薄荷绿赛车](docs/images/siming.png) | ![奶龙驾驶橘黄色赛车](docs/images/xiangan.png) |
| 薄荷绿配奶油白，入弯转向灵活。 | 蜜橘色配暖黄，长直道极速最高。 |
| **豆姐 · 03 · 均衡型** | **灭建国 · 08 · 重装型** |
| ![豆姐驾驶红黑赛车](docs/images/doujie.png) | ![灭建国驾驶紫金赛车](docs/images/thanos.png) |
| 车身沿用红围巾和黑毛衣的配色，转向和极速适中。 | 深紫车身配金色装甲条，碰护栏时损失的速度较少。 |
| **乐邦 · 23 · 爆发型** | **坤坤 · 25 · 漂移型** |
| ![乐邦驾驶紫金球衣配色的赛车](docs/images/lebron.png) | ![坤坤驾驶银灰赛车](docs/images/kun.png) |
| 金色车身搭配球衣紫和 23 号，起步加速快。 | 银灰底、背带双黑条和篮球橙轮毂，漂移蓄力更快。 |

## 载具

| 思明 · 凌云路与思源谷 | 翔安 · 德旺长环 |
| :---: | :---: |
| ![豆姐的专属自行车](docs/images/valley.png) | ![乐邦的专属电动车](docs/images/electric.png) |
| 思明两条赛道可选卡丁车、自行车。 | 翔安可选卡丁车、自行车、电动车。 |

每种载具沿用车手的车号与配色。卡丁车直道最快，自行车转向更灵活，电动车低速加速更快。切换到思明时，已选的电动车会换成卡丁车。

### 石板路上的手感

三条赛道每次开赛都会重新随机分布起伏强弱。全程都有板缝，轻颠路段也能感到车轮过缝。石板接缝越深，坡面越歪，冲击就越明显。同一场比赛中，六位车手跑的是同一套路面，每一圈都可以沿用上圈找到的路线。

| 载具 | 驾驶时能感觉到的变化 |
| --- | --- |
| 卡丁车 | 四轮分别压过高低不同的石板，车身短促侧倾，方向盘轻微回打，能听到连续的底盘敲击声。 |
| 自行车 | 前轮过缝时车把轻摆，后轮跟上时坐垫把人向上弹起，伴随短促的轮胎声和链条声。 |
| 电动车 | 车轮上下移动，车身缓慢压缩、回弹，车把相对稳定。过缝声低沉，电机声随负荷变化。 |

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
- 思明凌云路·思源谷约 1586 米，每场 2 圈。沿凌云路爬坡，过连续发卡弯后抵达思源谷水库，经花圃、凌云隧道下坡。路线参考[厦大建筑与土木工程学院的思源谷介绍](https://arch.xmu.edu.cn/info/1161/12323.htm)和[厦大环校跑路线](https://news.xmu.edu.cn/info/1025/436061.htm)。山脚回程是游戏连接段，38 米相对高差和坡度是游戏设计值。
- 使用公开地图路网、楼体轮廓和湖岸坐标。比赛路线为多段车行路和步道拼成的游戏闭环，有加宽、圆角和部分建筑退让。建筑立面、天空、树木、路牌和石板起伏为美术重建，未实地测量。三条赛道全程铺花岗岩板，标线和加速箭头直接绘在石板上。每个车轮从同一套路面高度数据采样，影响车身颠簸、俯仰和侧倾。请勿将赛道用作导航。

## 修改与构建

使用 Node.js 和 npm。首次运行 npm ci 安装依赖，然后运行 `npm run build`。根目录的 `index.html` 是构建模板，生成的 `厦园飞车.html` 和 `docs/index.html` 分别用于离线游玩和 GitHub Pages。发布新版时，将离线文件以 `xmu-kart.html` 的文件名附在最新的 GitHub Release 中。npm test 在装有 Chrome 的机器上执行线路占用检测、浏览器交互和加速模拟完赛检查，测试使用临时浏览器配置，生成若干截图。test.cjs 可以单独生成更多视角截图。

- engine.js 与 map.json 管理坐标与路径，world.js 管理校园及光照，valley.js 生成思源谷山体和隧道。
- paving.js、track.js 管理石板、标线和道具位置，race.js 管理输入、对手和计圈。suspension.js 计算车轮接触、悬挂和过缝冲击，road-test.cjs 在相同路段和速度下对比三类载具。
- drivers.js 生成奶娃和奶龙，doujie.js 根据三视图构建豆姐的脸部、偏分短发、红围巾和驾驶动作，kart.js 负责车辆与驾驶姿态。停留在选车画面可看到奶娃捧腹笑、奶龙抬手和吐舌。角色权利归相应权利人。
- thanos.js 构建灭建国的面部、肩甲和手套。lebron.js 和 kun.js 分别生成乐邦和坤坤。character.js 提供共用曲面和着色逻辑，.rgb 文件保存参考图中的面部颜色采样。bike.js 负责自行车、电动车和踩踏动作。
- main.js、index.html 和 audio.js 负责游戏流程、界面、视角与声音。

## 数据和素材

- 地图数据 © OpenStreetMap contributors，https://www.openstreetmap.org/copyright 。map.json 中的衍生地理数据按 ODbL 1.0 提供，https://opendatacommons.org/licenses/odbl/1-0/ 。坐标为东、南方向局部米制近似值，思明原点 118.097°E 24.437°N，翔安原点 118.311°E 24.610°N。经度系数 101320，纬度系数 111000。数组依次为思明芙蓉湖、翔安德旺长环、思明凌云路。path 为路线控制点，lake 为湖岸，roads 为背景路网，buildings 为建筑轮廓和楼层参考值。
- 思明地图参考 https://ucmsr.xmu.edu.cn/download/2faa6e2e0476eff53c076b34d3e5a272.pdf#page=30
- 嘉庚楼群参考 https://arch.xmu.edu.cn/info/1013/12943.htm
- 校园照片参考 https://ctld.xmu.edu.cn/xiamendaxuejiaoyujiaoxuefazhanpeixunzhinan.pdf#page=29
- 翔安平面图 https://libx.xmu.edu.cn/bggk/xaxqpmt.htm
- 德旺图书馆参考 https://news.xmu.edu.cn/info/1025/534322.htm
- 花岗岩漫反射与法线图来自 Poly Haven，Granite Tile 04，CC0，https://polyhaven.com/a/granite_tile_04
- 天空来自 Poly Haven，Kloofendal 48d Partly Cloudy (Pure Sky)，CC0，https://polyhaven.com/a/kloofendal_48d_partly_cloudy_puresky
- Three.js 使用 MIT 许可，见 THREE-LICENSE.txt。
