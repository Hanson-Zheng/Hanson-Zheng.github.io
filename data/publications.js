const publicationsUpdatedOn = "2026-Dec-24";
const publicationsData = [
  {
    "title": "An Autonomous and Hardware-Agnostic Vision-Servoed System for Microdevice Injection",
    "titleZh": "不依赖特定硬件的自主视觉伺服微器件植入系统",
    "authors": [
      "Yumin Zheng",
      "Runjia Tan",
      "Rui Jiao",
      "Sunwoo Lee"
    ],
    "correspondingAuthors": [
      "Sunwoo Lee"
    ],
    "venue": "2026 IEEE International Conference on Robotics and Automation (ICRA)",
    "venueZh": "IEEE 机器人与自动化国际会议",
    "venueAbbr": "ICRA",
    "venueShort": "IEEE ICRA",
    "year": 2026,
    "publicationDate": "20260930",
    "coFirstAuthors": [
      "Yumin Zheng",
      "Runjia Tan"
    ],
    "type": "Inproceedings",
    "links": {
      "pdf": "https://doi.org/10.1109/ICRA57385.2026.11697121",
      "doi": "https://doi.org/10.1109/ICRA57385.2026.11697121",
      "project": "project/microdevice-injection/index.html"
    },
    "abstract": "Automated manipulation of nanoliter-scale implantable microdevices (IMDs) typically relies on complex, custom-built robotic setups that are difficult to reproduce and require extensive manual calibration. To address this challenge, this paper proposes an easily deployable and highly reproducible vision-servoed manipulation system for IMDs. Based on standard commercial off-the-shelf devices, the proposed platform is hardware-agnostic and eliminates the need for tedious manual calibration. The automated workflow seamlessly integrates coarse positioning, auto-focus, and marker-aided centering to achieve robust precision. The system is validated using a sub-nanoliter IMD, the microscale optoelectronic tetherless electrode (MOTE). Experimental results demonstrate that the proposed framework requires minimal manual intervention and significantly reduces operating time by 47.2 % compared to manual injection performed by an experienced user. These results pave the way for economical, high-throughput, and automated IMD-based in vitro and in vivo experiments, and beyond.",
    "abstractZh": "自动操纵纳升级可植入微器件（IMD）通常依赖专门搭建的机器人平台。这类平台难以复现，还需要大量人工标定。我们用市售标准设备搭建了一套视觉伺服系统，将粗定位、自动对焦和基于标记的对中整合为自动流程。系统可适配不同硬件，便于部署和复现，并能在省去繁琐标定的同时保持定位精度。我们使用体积小于 1 nL 的微型无系留光电电极（MOTE）验证了这套系统。与熟练操作者手动植入相比，系统只需少量人工干预，操作时间缩短了 47.2%。这一方法为低成本、高通量地开展基于植入式微器件的自动化体外和体内实验提供了条件。",
    "id": "11697121_ICRA2026"
  },
  {
    "title": "A Closed-Loop and Data-Driven Decoding Algorithm for Optical Pulse Position Modulated Uplinks in Neural Implants",
    "titleZh": "用于神经植入器件光学脉冲位置调制上行链路的闭环数据驱动解码算法",
    "authors": [
      "Yumin Zheng",
      "Rui Jiao",
      "Sunwoo Lee"
    ],
    "correspondingAuthors": [
      "Sunwoo Lee"
    ],
    "venue": "2026 IEEE International Conference on Acoustics, Speech and Signal Processing (ICASSP)",
    "venueZh": "IEEE 声学、语音与信号处理国际会议",
    "venueAbbr": "ICASSP",
    "venueShort": "IEEE ICASSP",
    "coFirstAuthors": [
      "Yumin Zheng",
      "Rui Jiao"
    ],
    "year": 2026,
    "publicationDate": "20260421",
    "type": "Inproceedings",
    "links": {
      "pdf": "https://doi.org/10.1109/ICASSP55912.2026.11462355",
      "doi": "https://doi.org/10.1109/ICASSP55912.2026.11462355",
      "project": "project/optical-ppm-decoding/index.html"
    },
    "abstract": "Advanced implantable microsystems (IMs) employ pulse position modulation (PPM) for data transmission. However, identifying PPM pulses whose signal-to-noise ratios (SNRs) have been heavily attenuated and fluctuating within biological media is challenging. An efficient decoding algorithm can not only relax the IM design equirements, but also increase its operational depth. We present one such PPM decoding algorithm that is adaptive and closed-loop, utilizing a proportional-integral feedback control, and leverages a microsystem’s periodic clock for reference enhancement. For verification, we model a PPM channel based on experimental data from a neural recording autonomous microsystem, microscale optoelectric tetherless electrode (MOTE). Across test datasets with low and varying SNRs, the algorithm provides higher recall and F1 scores compared to the traditional Otsu’s Method and Otsu-based thresholding. This enhanced pulse detectability translates to a 24 % reduction in total power requirement, demonstrating how our algorithmic improvement directly translates into improved system performance.",
    "abstractZh": "植入式微系统可用脉冲位置调制（PPM）传输数据。光信号穿过生物组织时，脉冲的信噪比会大幅下降并随时间波动，使脉冲难以检出。提高解码效率既能放宽对植入器件的设计要求，也有望增加工作深度。我们提出一种自适应闭环解码算法，引入比例–积分反馈控制，并利用微系统自身的周期性时钟增强参考信号。为验证算法，我们根据自主神经记录微系统 MOTE（微型无系留光电电极）的实测数据建立了 PPM 信道模型。在低信噪比和信噪比变化的测试数据集上，该算法的召回率和 F1 分数均高于传统大津法（Otsu）及基于大津法的阈值判决方法。脉冲检出能力的提升使系统所需总功率降低了 24%。",
    "citations": 1,
    "citationsByYear": {
      "2026": 1
    },
    "id": "11462355_ICASSP2026"
  },
  {
    "title": "A 43 μm × 269 μm Light-Adaptive Optoelectronic Autonomous Microsystem for Neural Recording",
    "titleZh": "一种用于神经记录的 43 μm × 269 μm 光照自适应自主光电微系统",
    "authors": [
      "Rui Jiao",
      "Yumin Zheng",
      "Azmaeen M. Nibras",
      "Shahaboddin Ghajari",
      "Sanaz Sadeghi",
      "Alejandro J. Cortese",
      "Paul L. McEuen",
      "Alyosha C. Molnar",
      "Sunwoo Lee"
    ],
    "correspondingAuthors": [
      "Sunwoo Lee"
    ],
    "coFirstAuthors": [
      "Rui Jiao",
      "Yumin Zheng"
    ],
    "venue": "IEEE Transactions on Biomedical Circuits and Systems",
    "venueZh": "IEEE 生物医学电路与系统汇刊",
    "venueAbbr": "TBioCAS",
    "venueShort": "IEEE TBioCAS",
    "year": 2026,
    "publicationDate": "20260112",
    "type": "Article",
    "links": {
      "pdf": "https://doi.org/10.1109/TBCAS.2026.3652195",
      "doi": "https://doi.org/10.1109/TBCAS.2026.3652195",
      "project": "project/fb-mote/index.html"
    },
    "abstract": "We present a 43 µm × 269 µm tetherless neural recording microsystem in which the CMOS bulk is forward-biased to utilize silicon junctions as a photovoltaic source. Our microsystem, forward-bulk microscale optoelectronic tetherless electrode (FB-MOTE), can operate with as low as 0.2 µA at 0.317 V and can withstand light intensity up to 1200 µW/mm2, and is power-adaptive: the higher available power increases the system bandwidth while maintaining the input-referred integrated noise. To balance adaptability and stability, we have designed our amplifier to take up most of the additional power, hence acting like a regulator, while the other circuit blocks are PTAT-biased to remain relatively stable across available power levels. The amplified neural signals are pulse position modulated (PPM) and optically transmitted through an AlGaAs microscale light emitting diode (µLED) for its information-per-photon efficiency, where the µLED driver is designed to maximize the emission-to-area ratio. Finally, we discuss various light-induced effects observed in measurements and introduce a simulation methodology to account for such effects and its limitations. Our forward-bulk CMOS microsystem provides an approach that can effectively harness and account for the available light in optoelectronic systems design.",
    "abstractZh": "我们设计了一种 43 μm × 269 μm 的无系留神经记录微系统。系统对 CMOS 衬底施加正向偏置，利用硅结的光伏效应供电。这种微型无系留光电电极（FB-MOTE）在 0.317 V 下仅需 0.2 μA 即可工作，可耐受高达 1200 μW/mm² 的辐照度。随着可用功率增加，系统带宽扩大，输入折算积分噪声保持稳定。为兼顾自适应能力和稳定性，我们让放大器消耗大部分新增功率，起到调节作用。其余电路采用与绝对温度成正比（PTAT）的偏置，在不同供电水平下保持相对稳定。放大后的神经信号经脉冲位置调制（PPM）编码，由 AlGaAs 微型发光二极管（μLED）以光脉冲回传，以提高每个光子携带的信息量。μLED 驱动器则针对单位面积的发光输出进行了优化。文中还讨论了测量中观察到的光致效应、如何在仿真中描述这些效应，以及该方法的局限。这一设计展示了如何在光电微系统中利用入射光能，并将光照对电路的影响纳入设计。",
    "citations": 3,
    "citationsByYear": {
      "2026": 3
    },
    "id": "11339461_TBCAS2026"
  },
  {
    "title": "A subnanolitre tetherless optoelectronic microsystem for chronic neural recording in awake mice",
    "titleZh": "用于清醒小鼠长期神经记录的亚纳升级无系留光电微系统",
    "authors": [
      "Sunwoo Lee",
      "Shahaboddin Ghajari",
      "Sanaz Sadeghi",
      "Yumin Zheng",
      "Hind Zahr",
      "Alejandro J. Cortese",
      "Wenchao Gu",
      "Kibaek Choe",
      "Aaron Mok",
      "Melanie Wallace",
      "Rui Jiao",
      "Chunyan Wu",
      "Jesse C. Werth",
      "Weiru Fan",
      "Praneeth Mogalipuvvu",
      "Ju Uhn Park",
      "Shitong Zhao",
      "Conrad Smart",
      "Thomas A. Cleland",
      "Melissa R. Warden",
      "Jan Lammerding",
      "Tianyu Wang",
      "Jesse H. Goldberg",
      "Paul L. McEuen",
      "Chris Xu",
      "Alyosha C. Molnar"
    ],
    "correspondingAuthors": [
      "Sunwoo Lee"
    ],
    "venue": "Nature Electronics",
    "venueZh": "自然·电子学",
    "venueAbbr": "Nat. Electron.",
    "venueShort": "Nature Electronics",
    "year": 2025,
    "publicationDate": "20251103",
    "type": "Article",
    "links": {
      "pdf": "https://doi.org/10.1038/s41928-025-01484-1",
      "doi": "https://doi.org/10.1038/s41928-025-01484-1",
      "project": "project/tetherless-neural-recording/index.html"
    },
    "abstract": "The long-term recording of neural activity could be used to understand complex behaviours and disorders. However, the development of technology capable of such measurements faces a variety of technical challenges, including the relative motion between recording electrodes and tissue and the excessive displaced volume from implanted electronics. Here we report a subnanolitre-volume tetherless optoelectronic microsystem for neural recording. The system relies on light for photovoltaic power and data transfer, through a light-emitting diode, eliminating the need for wires or other tethers. It uses a single AlGaAs diode as both photovoltaic and light-emitting diode. Complementary metal–oxide–semiconductor circuits provide low-noise amplification, pulse-position-modulated encoding and electro-optical transduction. Two-dimensional materials processing techniques, vacuum annealing and atomic layer deposition, in conjunction with a standard complementary metal–oxide–semiconductor fabrication process, provide compact encapsulation against the corrosive conditions of biological media. We show that the subnanolitre neural implant is capable of chronic (365 days) in vivo recordings in awake mice.",
    "abstractZh": "长期记录神经活动有助于理解复杂行为及相关障碍。实现长期记录仍面临多项挑战，其中包括记录电极与组织之间的相对运动，以及植入电子器件占据的组织体积过大。我们研制了一种体积小于 1 nL 的无系留光电神经记录微系统。系统用同一只 AlGaAs 二极管接收光能并以发光方式传回数据，省去了导线和其他物理连接。互补金属氧化物半导体（CMOS）电路完成低噪声放大、脉冲位置调制编码和电光转换。我们将二维材料加工、真空退火和原子层沉积技术与标准 CMOS 工艺相结合，在微小体积内完成封装，使器件能够耐受生物介质的腐蚀。在清醒小鼠体内，这一亚纳升级植入器件实现了长达 365 天的神经记录。",
    "citations": 17,
    "citationsByYear": {
      "2026": 17
    },
    "id": "4192802501484_NE2025"
  },
  {
    "title": "A 43 µm × 269 µm, Light-Tolerant and Power-Adaptive Forward-Bulk Optoelectrical Microsystem for Tetherless Neural Recording",
    "titleZh": "用于无系留神经记录的 43 μm × 269 μm 耐光照、功率自适应衬底正偏光电微系统",
    "authors": [
      "Rui Jiao",
      "Yumin Zheng",
      "Shahaboddin Ghajari",
      "Sanaz Sadeghi",
      "Alejandro J. Cortese",
      "Paul L. McEuen",
      "Alyosha C. Molnar",
      "Sunwoo Lee"
    ],
    "correspondingAuthors": [
      "Sunwoo Lee"
    ],
    "venue": "2025 IEEE International Symposium on Circuits and Systems (ISCAS)",
    "venueZh": "IEEE 国际电路与系统研讨会",
    "venueAbbr": "ISCAS",
    "venueShort": "IEEE ISCAS",
    "year": 2025,
    "publicationDate": "20250627",
    "type": "Inproceedings",
    "links": {
      "pdf": "https://doi.org/10.1109/ISCAS56072.2025.11044230",
      "doi": "https://doi.org/10.1109/ISCAS56072.2025.11044230",
      "project": "project/fb-mote/index.html"
    },
    "abstract": "A sub-nanoliter, light-tolerant (780 µW/mm2), and power-adaptive forward-bulk optoelectronic microsystem for tetherless neural recording is presented. The CMOS bulk is used as a power harvester to utilize photogenerated carriers and a lower transistor threshold voltage for low power design (~0.3 µA at ~0.32 V). Increasing optical power boosts the system bandwidth to 14 kHz and the sampling frequency to 18.2 kHz, while maintaining the integrated input-referred noise (~10 µVRMS) stable, with an NEF of 2.34.",
    "abstractZh": "我们研制了一种亚纳升级无系留神经记录光电微系统，采用衬底正向偏置，可耐受 780 μW/mm² 的辐照度，并能随可用功率调整工作带宽。CMOS 衬底收集光生载流子以获取能量，衬底正向偏置降低了晶体管阈值电压，使系统能在约 0.32 V、0.3 μA 下运行。随着光功率增加，系统带宽可达 14 kHz，采样频率可达 18.2 kHz。输入折算积分噪声保持在约 10 μV RMS，噪声效率因子（NEF）为 2.34。",
    "citations": 2,
    "citationsByYear": {
      "2026": 2
    },
    "id": "11044230_ISCAS2025"
  },
  {
    "title": "A High-Sensitivity Partial Discharge Detection System Based on a Superwide-Band Reconfigurable Antenna Sensor for Insulation Diagnosis in IIoT Applications",
    "titleZh": "基于超宽带可重构天线传感器的高灵敏度局部放电检测系统及其在工业物联网绝缘诊断中的应用",
    "authors": [
      "Yange Wang",
      "Yumin Zheng",
      "Zhou Shu",
      "Shiquan Wang",
      "Wensong Wang",
      "Yuanjin Zheng"
    ],
    "correspondingAuthors": [
      "Yuanjin Zheng"
    ],
    "coFirstAuthors": [
      "Yange Wang",
      "Yumin Zheng"
    ],
    "venue": "IEEE Internet of Things Journal",
    "venueZh": "IEEE 物联网期刊",
    "venueAbbr": "IoT-J",
    "year": 2025,
    "publicationDate": "20250623",
    "type": "Article",
    "links": {
      "pdf": "https://doi.org/10.1109/JIOT.2025.3582276",
      "doi": "https://doi.org/10.1109/JIOT.2025.3582276"
    },
    "abstract": "Accurate partial discharge (PD) detection and insulation diagnosis are essential for ensuring the operational safety of high-voltage (HV) power equipment, while wideband high sensitivity PD detection is extremely imperative since most of the PD events reflecting potential insulation defects have low strength (<1 pC) with wideband features. However, conventional wideband detection methods, such as high-frequency (HF) antennas often suffer from the tradeoff between low sensitivity, increased noise and the bandwidth requirements due to their low-Q features in the wideband sensing, and the vulnerability to in-band narrowband interference, especially in complex industrial environments. To address these challenges, this article proposes a novel high sensitivity super-wideband PD detection system for Industrial Internet of Things (IIoT) applications integrating a reconfigurable HF antenna sensor (RHAS), a bandwidth-reconfigurable low-noise amplifier (BRLNA), and a sub-band synthesis algorithm with built-in narrowband interference rejection (NIR) function. The RHAS captures weak PD signals across 48 high-Q sub-bands, which are individually amplified and digitally synthesized to reconstruct the wideband signal with enhanced sensitivity. The proposed system enables remote, clamp-free PD detection with strong NIR capability near grounded conductors, significantly outperforming the traditional sensors, such as HF current transformers (HFCTs). Experimental results demonstrate a detection bandwidth from 1.4 to 98.2 MHz (194.38% relative bandwidth) and a minimum detectable PD level of 0.3 pC. Compared with HFCT-based systems, the proposed method achieves a 0.4–4.2 dB improvement in PD signal-to-noise ratio (SNR) and a 6.1–8.4 dB increase in total system gain. These results validate the effectiveness and robustness of the proposed approach for high-sensitivity wideband PD monitoring.",
    "abstractZh": "准确检测局部放电并诊断绝缘缺陷，对高压电力设备的安全运行至关重要。大多数反映潜在绝缘缺陷的局部放电信号频带宽、放电量小于 1 pC，因此检测系统需要在宽频带内保持高灵敏度。传统高频天线在宽带工作时品质因数较低，难以兼顾带宽、灵敏度和噪声性能，在复杂工业环境中还容易受到带内窄带干扰。面向工业物联网（IIoT），我们将可重构高频天线传感器、带宽可调的低噪声放大器，以及具有窄带干扰抑制功能的子频带合成算法集成到同一套系统中。传感器在 48 个高品质因数子频带内捕获微弱放电信号，各子带分别放大，再通过数字合成重建宽带信号。系统可以在接地导体附近远距离检测局部放电，无需夹装传感器，并能有效抑制窄带干扰。实测检测频带为 1.4–98.2 MHz，相对带宽为 194.38%，最低可检测放电量为 0.3 pC。与采用高频电流互感器（HFCT）的系统相比，放电信号的信噪比提高了 0.4–4.2 dB，系统总增益提高了 6.1–8.4 dB。实验验证了这一方法在高灵敏度宽带局部放电监测中的有效性和鲁棒性。",
    "citations": 2,
    "citationsByYear": {
      "2025": 1,
      "2026": 1
    },
    "id": "11048658_JIOT2025"
  },
  {
    "title": "Design, Modeling, and Control of a Coaxial Drone",
    "titleZh": "共轴无人机的设计、建模与控制",
    "authors": [
      "Liangming Chen",
      "Jiaping Xiao",
      "Yumin Zheng",
      "N Arun Alagappan",
      "Mir Feroskhan"
    ],
    "correspondingAuthors": [
      "Mir Feroskhan",
      "Yumin Zheng"
    ],
    "coFirstAuthors": [
      "Liangming Chen",
      "Jiaping Xiao"
    ],
    "venue": "IEEE Transactions on Robotics",
    "venueZh": "IEEE 机器人学汇刊",
    "venueAbbr": "T-RO",
    "venueShort": "IEEE T-RO",
    "year": 2024,
    "publicationDate": "20240115",
    "type": "Article",
    "links": {
      "pdf": "https://doi.org/10.1109/TRO.2024.3354161",
      "doi": "https://doi.org/10.1109/TRO.2024.3354161",
      "project": "project/coaxial-drone/index.html"
    },
    "abstract": "Various quadrotor drones have been developed in recent years, mainly focusing on either improving maximum thrust per platform area or flight maneuverability. Evidently, achieving both advantages simultaneously is a challenging task, since they call for opposing rotor requirements. Specifically, improving the drone's maximum thrust per platform area mainly requires reducing the number of rotors to make way for larger and more powerful rotors. While this can be an effective method to increase overall thrust, improving flight maneuverability requires a greater number of rotors to generate larger rotating torques or to increase the thrust vectoring capability. To address this challenge, we design a novel coaxial drone with two contra-rotating rotors for high thrust efficiency while enabling independent dual-axis rotor rotation to maintain maneuverability along the roll and pitch axes. The thrust vectoring capability is provided by two dedicated servomotors connected vertically in series with the coaxial propellers to produce a compact and elongated fuselage frame. A nonlinear flight model in six degrees of freedom is developed for the underactuated system, incorporating four control inputs from the two propellers and servos, respectively. Consequently, a nonlinear control allocation approach is proposed such that the drone can produce a desired control force and yaw torque to stabilize the drone's position and yaw angle. For the uncontrolled roll and pitch dynamics, a damping component is added such that the roll and pitch angular velocities can also be stabilized. Both numerical simulations and real experiments are conducted to validate the design of the drone and the effectiveness of the proposed control strategy.",
    "abstractZh": "四旋翼无人机的设计往往侧重于提高单位平台面积的最大推力或改善飞行机动性。两者对旋翼布局的要求不同。减少旋翼数量，可以为尺寸更大、推力更高的旋翼留出空间。增加旋翼数量则有利于产生更大的转矩或增强推力矢量调节能力。我们设计了一种共轴无人机，用一对反向旋转的旋翼获得较高的推力效率，同时让旋翼组件可绕两个轴独立倾转，以保持滚转和俯仰机动性。两个专用舵机与共轴旋翼沿竖直方向串联，既能调节推力方向，也使机身保持紧凑、细长。针对这一欠驱动系统，我们建立了六自由度非线性飞行动力学模型，四个控制输入分别来自两副旋翼和两个舵机。非线性控制分配算法使无人机产生期望的控制力和偏航力矩，以稳定位置和偏航角。对于未直接控制的滚转和俯仰运动，我们引入阻尼项以稳定这两个方向的角速度。数值仿真和实机实验验证了飞行器设计及控制策略的有效性。",
    "citations": 74,
    "citationsByYear": {
      "2024": 10,
      "2025": 41,
      "2026": 23
    },
    "id": "10399791_TRO2024"
  }
];
