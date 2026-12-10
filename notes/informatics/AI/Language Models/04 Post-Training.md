[^Date]: 2026.12.10
[^Title]: Post-Training
[^Tag]: Informatics, Machine Learning, Language Models
[^Order]: 4

语言模型建模的是序列上token的分布。从这个角度看，当我们用post-train试图教会模型做某个特定任务的时候，我们是在调整模型的这一分布。

## Supervised Fine-Tuning

SFT时，你有一个已有的数据集$\mathcal D=\{(x_i,y_i)\}_{i=1}^N$（人类标注的，或者任何通过某种外部的方式获得的）。这个数据集可以看成一个经验分布 $p_{\mathcal D}$。SFT就是让模型原来的分布去靠近这个数据集的分布。

我们用交叉熵算loss。给定上下文$x$，模型输出回答$y$的概率写作 $p_\theta(y\mid x)=\prod\limits_t p_\theta(y_t\mid x,y_{<t})$。我们要最小化$-\,\mathbb{E}_{(x,y)\sim p_{\mathcal D}}\left[\log p_\theta(y\mid x)\right]$，也即最大化$\mathbb{E}_{(x,y)\sim p_{\mathcal D}}\left[\sum\limits_{t}\log  p_\theta(y_t\mid x,y_{<t})\right]$。训练时，在数据集的各对$(x_i,y_i)$，对于模型逐个输出的token $y_i^{(t)}$用对应的梯度做反向传播。我们要最大化$\mathcal L=\dfrac1N\sum\limits_{i=1}^N\sum\limits_t\log p_\theta\big(y_i^{(t)}\mid x_i,y_i^{<t}\big)$。梯度为$\nabla_\theta\mathcal L=\dfrac1N\sum\limits_{i=1}^N\sum\limits_t\nabla_\theta\log p_\theta\big(y_i^{(t)}\mid x_i,y_i^{<t}\big)$。

让我们进一步考察梯度是如何作用在模型的输出层上的。输出层的next token概率分布由向量$z\in \mathbb{R}^{|V|}$给出，$|V|$是词表大小。输出层是一个softmax函数，给定$x,y_{<t}$时输出token $a$的概率是$p_\theta(a \mid x,y_{<t}) =\dfrac{e^{z_a}}{\sum\limits_{b}e^{z_b}}$。根据我们对梯度的推导，作用在$z$上的梯度是

$$
\begin{aligned}
&\dfrac{\partial}{\partial z_a}\log p_\theta(y_t\mid x,y_{<t})\\
=&\dfrac{\partial}{\partial z_a}\log\dfrac{e^{z_{y_t}}}{\sum\limits_b e^{z_b}}\\
=&\dfrac{\partial}{\partial z_a}\left(z_{y_t}-\log\sum\limits_b e^{z_b}\right)\\
=&\mathbb 1[a=y_t]-\dfrac{1}{\sum\limits_b e^{z_b}}\cdot\dfrac{\partial}{\partial z_a}\sum\limits_b e^{z_b}\\
=&\mathbb 1[a=y_t]-\dfrac{e^{z_a}}{\sum\limits_b e^{z_b}}\\
=&\mathbb 1[a=y_t]-p_\theta(a\mid x,y_{<t})
\end{aligned}
\notag
$$

这可以看作分布向量$p_\theta(\cdot \mid x,y_{<t})$叠加一个one-hot向量$u_{y_t}$，也即

$$
\dfrac{\partial}{\partial z}\log p_\theta(y_{t}\mid x,y_{<t})=u_{y_t}-p_\theta(\cdot\mid x,y_{<t})
\notag
$$

由此可见，SFT会在模型每次预测next token时，把数据集里的“标准答案”那个token的概率推高，同时把其余每个token压低（压低的量正比于模型当前给它的概率）。SFT会倾向于把整个模型拉向“数据集”，这种调整是按照数据集里各模式出现的频率加权的，它对于数据集的各种模式不做区分，无论这种模式是我们的训练目标，或只是一种标注者习惯的格式，或只是一些废话或连接词。比如，SFT数据集里的代码都是没有注释的，那么微调之后模型在所有写代码的任务上都会更倾向于不写注释，因为梯度下降会惩罚所有和数据集的next token不相符的写法。因此，SFT在模型学会目标的新技能时，倾向于破坏模型旧有的技能，这部分旧技能被迫为新技能让路。

同时我们也会看到，SFT梯度下降的终点是由数据集确定的：目标函数$-\mathbb{E}_{(x,y)\sim p_{\mathcal D}}\left[\log p_\theta(y\mid x)\right]$可以看作是最小化$\text{KL}(p_{\mathcal D}\|p_\theta)$（因为entropy $H(p_{\mathcal D})$这一项是常数），它有唯一的最小值点$p_\theta=p_{\mathcal D}$。这和RL不同，在RL里梯度方向由模型实时的行为以及反馈来确定。不过，这也给了SFT在“冷启动(cold-start)”任务上的优势。在调整模型分布的时候，RL需要模型至少有概率碰到正确的模式，然后再强化这一模式。但是如果模型刚开始就碰不到任何正确模式，就必须用SFT先把分布整体拉过去。

## Reinforcement Learning

为了理解大模型上的RL，我们首先对大模型建模RL中的Markov Decision Process。在这里，状态$s_t$是当前context（prompt）加上已经生成的前$t$个token；动作$a_t$是下一个token，动作空间是整个词表；转移是确定性的，就是把 token 接上去；奖励只在整条序列结束时给一次，比如验证器判对为1否则为0。策略 $\pi_\theta(a_t \mid s_t)$ 就是模型的 next-token 分布。给定上下文$x$，一条完整回答 $y$ 的概率是 $\pi_\theta(y\mid x) = \prod\limits_t \pi_\theta(y_t \mid x, y_{<t})$。目标函数是$J(\theta) = \sum\limits_{y}r(y)\cdot \pi_\theta(y\mid x)$，我们要最大化这个函数。

目标函数的梯度直接算是$\nabla_\theta J = \sum\limits_y r(y)\nabla_\theta \pi_\theta(y\mid x)$。它不能采样$y$来算，因为不带有$\pi_\theta(y\mid x)$这个因子。不过，注意到同时乘一个再除一个$\pi_\theta(y\mid x)$，后面部分用一下多元函数求导的链式法则，恰好可以给出原函数$\log \pi_\theta(y\mid x)$：

$$
\begin{aligned}
\nabla_\theta J=& \sum\limits_y r(y)\nabla_\theta \pi_\theta(y\mid x)\\=&\sum\limits_y \pi_\theta(y\mid x)\, r(y)\,\dfrac{\nabla_\theta \pi_\theta(y\mid x)}{\pi_\theta(y\mid x)} \\
=&\sum\limits_y \pi_\theta(y\mid x)\, r(y)\,\nabla_\theta \log\pi_\theta(y\mid x)\\
=& \ \mathbb{E}_{y\sim\pi_\theta}\left[r(y)\,\nabla_\theta\log\pi_\theta(y\mid x)\right]
\end{aligned}
\notag
$$

这称为策略梯度(policy gradient)。

所以，在大模型上的RL可以直接采样模型的输出并计算对应的reward，得到$(x_i,y_i,r_i),i\in [N]$，那么可以用$\dfrac1N\sum\limits_{i=1}^N r_i\,\nabla_\theta\log\pi_\theta(y_i\mid x_i)$估计梯度。根据定义，$\log\pi_\theta(y_i\mid x_i)$展开就是$\sum\limits_{t}\log \pi_\theta(y_i^{(t)}\mid x_i,y_i^{<t})$。因此我们需要获得生成$y_i$时next token的概率权重做反向传播。一般的做法是，把采出来的序列$y_i$整条喂回模型做一次前向，得到各个token的next token的对数概率，然后做反向传播。

和SFT的梯度做对比，对于token $y_i^{(t)}$而言，SFT给出的梯度是$\nabla_\theta\log p_\theta\left(y_i^{(t)}\mid x_i,y_i^{<t} \right)$，RL给出的梯度是$r_i\nabla_\theta\log \pi_\theta\left(y_i^{(t)}\mid x_i,y_i^{<t} \right)$，两者之差一个常量因子$r_i$。可见在输出层softmax预测next token的层面看，二者的数学是同构的。RL会倾向于把获得正的奖励的那个token的概率推高，同时把其余token压低。奖励越大，推高的越多，推高的程度和奖励的值线性相关。和SFT不同的是，RL并没有事先从外部给出一个梯度下降的终点。从“分布”的视角看，RL并没有提供一个外在可见的“目标分布”，而是由模型在采样过程中一点点被推向“某个终点”。

有一个观察是，如果reward只给0/1的信号，那么这样的RL本质上就是某种SFT：当$y_i$的reward为$1$时，做梯度下降$\nabla_\theta\log\pi_\theta(y_i\mid x_i)$；reward为0时，不做梯度下降。因此这样的0/1 reward本质上是一个筛选器，用它做RL相当于让模型自己生成数据，用这个筛选器筛出回答正确的，用这些正确的来做SFT。

而事实上，一个好的reward信号应当是期望为0的。举个极端的例子，如果在用0/1 verifier给signal的时候，给的不是0/1而是100/101。从数学上看这是没有问题的，新的策略梯度是$\mathbb{E}_{y\sim\pi_\theta}\left[(r(y)+100)\,\nabla_\theta\log\pi_\theta(y\mid x)\right]$，新增的项其实等于0：
$$
\begin{aligned}
&\mathbb{E}_{y\sim\pi_\theta}\left[100\,\nabla_\theta\log\pi_\theta(y\mid x)\right]\\
=& \sum\limits_{y}\pi_\theta(y\mid x)\cdot 100\nabla_\theta\log\pi_\theta(y\mid x)\\
=& \sum\limits_{y}\pi_\theta(y\mid x)\cdot 100\cdot\dfrac{1}{\pi_\theta(y\mid x)}\nabla_\theta \pi_\theta(y\mid x)\\
=&100\sum\limits_{y}\nabla_\theta \pi_\theta(y\mid x)\\
=&100\nabla_\theta \left(\sum\limits_{y}\pi_\theta(y\mid x)\right)\\
=&100\nabla_\theta (1)\\
=&0
\end{aligned}
$$
但在实际情况中，策略梯度是通过$N$次采样计算的，需要采样许许多多次才能抵消reward自带的bias。所以，一个更高效的做法是让reward减去这个均值来计算策略梯度。这个均值称为baseline，即为$\bar r$。策略梯度修改为：

$$
\nabla_\theta J=\mathbb{E}_{y\sim\pi_\theta}\left[(r(y)-\bar r)\,\nabla_\theta\log\pi_\theta(y\mid x)\right]
\notag
$$

其中，$r(y)-\bar r$称为advantage。在实践中，baseline无法做到完全精准，也不需要做到完全精准。根据我们的推导，我们只需要保证baseline是一个与采样结果无关的基准点，数学会保证它期望为零，我们要做的只是尽可能消除reward偏移带来的方差。比如，可以对每个样本$x_i$采样$k$条结果，令baseline $\bar r=\dfrac{1}{k}\sum\limits_{j=1}^{k}r_j$，然后使用策略梯度$\dfrac1k\sum\limits_{i=1}^k (r_i-\bar r)\,\nabla_\theta\log\pi_\theta(y_i\mid x_i)$更新参数。

## On-Policy Distillation

在RL里，是整条回答$y$回答完之后才给出奖励信号$r(y)$，所以逐token计算策略梯度时$r_i$是常量。现在，我们引入一个教师模型$T$，当它拿到$(x,y_{<t})$的前缀时，可以给出一个教师模型的next token分布$\pi_{T}(y_{t}\mid x,y_{<t})$。这样就可以逐token给出奖励信号，不必等待整个输出结束。这称为On-Policy Distillation(OPD)，它通过教师模型预测的分布来学习。其中，On-Policy指的是用来学习的数据（token）来自学生模型自己生成，而不是依赖某个外部的数据集。

OPD里，我们可以逐token推导目标函数，总的目标函数是各个token目标函数之和。我们还是想用交叉熵（KL）来定义目标函数。而KL是一个不对称函数，这里应该把教师模型的分布放在前，还是把学生模型放在前？两种方案都是可以的。前一种称为Forward KL OPD，后一种称为Reverse KL OPD。

Forward KL OPD的目标函数是$J(\theta)=\text{KL}(\pi_T(y_t\mid s_t)\|\pi_\theta(y_t\mid s_t))$，其中$s_t$也即上一节中的$x,y_{<t}$。计算策略梯度：

$$
\begin{aligned}
\nabla _\theta J(\theta)
=&\nabla _\theta\left[\sum\limits_{y_t}\pi_T(y_t\mid s_t)\log\dfrac{\pi_T(y_t\mid s_t)}{\pi_\theta(y_t\mid s_t)}\right]\\
=&\nabla _\theta\left[\sum\limits_{y_t}\pi_T(y_t\mid s_t)\log\pi_T(y_t\mid s_t)-\sum\limits_{y_t}\pi_T(y_t\mid s_t)\log\pi_\theta(y_t\mid s_t)\right]\\
=&-\sum\limits_{y_t}\pi_T(y_t\mid s_t)\nabla _\theta\log\pi_\theta(y_t\mid s_t)\\
=&-\mathbb{E}_{y_t\sim \pi_T(\cdot\mid s_t)}\left[\nabla_\theta \log\pi_\theta(y_t\mid s_t)\right]
\end{aligned}
\notag
$$

Reverse KL OPD的目标函数是$J(\theta)=\text{KL}(\pi_\theta(y_t\mid s_t)\|\pi_T(y_t\mid s_t))$。计算策略梯度：

$$
\begin{aligned}
\nabla _\theta J(\theta)=&\nabla _\theta\left[\sum\limits_{y_t}\pi_\theta(y_t\mid s_t)\log\dfrac{\pi_\theta(y_t\mid s_t)}{\pi_T(y_t\mid s_t)}\right]\\
=&\nabla _\theta\left[\sum\limits_{y_t}\pi_\theta(y_t\mid s_t)\log\pi_\theta(y_t\mid s_t)-\sum\limits_{y_t}\pi_\theta(y_t\mid s_t)\log\pi_T(y_t\mid s_t)\right]\\
=&\sum\limits_{y_t}\left[\nabla_\theta \pi_\theta(y_t\mid s_t)\cdot\log \pi_\theta(y_t\mid s_t)+\pi_\theta(y_t\mid s_t)\nabla_\theta \log\pi_\theta(y_t\mid s_t)-\nabla_\theta \pi_\theta(y_t\mid s_t)\cdot\log \pi_T(y_t\mid s_t)\right]\\
=&\sum\limits_{y_t}\left[ \log \pi_\theta(y_t\mid s_t)\nabla_\theta\pi_\theta(y_t\mid s_t)+\pi_\theta(y_t\mid s_t)\cdot \dfrac{1}{\pi_\theta(y_t\mid s_t)}\nabla_\theta \pi_\theta(y_t\mid s_t)-\log \pi_T(y_t\mid s_t)\nabla_\theta \pi_\theta(y_t\mid s_t)\right]\\
=&\sum\limits_{y_t}\left[ \log \pi_\theta(y_t\mid s_t)\nabla_\theta\pi_\theta(y_t\mid s_t)\right]+\nabla_\theta\left[\sum\limits_{y_t} \pi_\theta(y_t\mid s_t)\right]-\sum\limits_{y_t}\left[\log \pi_T(y_t\mid s_t)\nabla_\theta \pi_\theta(y_t\mid s_t)\right]\\
=&\sum\limits_{y_t}\left[ \log \pi_\theta(y_t\mid s_t)\nabla_\theta\pi_\theta(y_t\mid s_t)\right]+\nabla_\theta\left[1\right]-\sum\limits_{y_t}\left[\log \pi_T(y_t\mid s_t)\nabla_\theta \pi_\theta(y_t\mid s_t)\right]\\
=&\sum\limits_{y_t}\log\dfrac{\pi_{\theta}(y_t\mid s_t)}{\pi_T(y_t\mid s_t)}\nabla _\theta\pi_\theta(y_t\mid s_t)\\
=&\sum\limits_{y_t}\log\dfrac{\pi_{\theta}(y_t\mid s_t)}{\pi_T(y_t\mid s_t)}\pi_\theta(y_t\mid s_t)\nabla _\theta\log\pi_\theta(y_t\mid s_t)\\
=& \ \mathbb{E}_{y_t\sim \pi_\theta(\cdot\mid s_t)}\left [\log\dfrac{\pi_{\theta}(y_t\mid s_t)}{\pi_T(y_t\mid s_t)}\nabla _\theta\log\pi_\theta(y_t\mid s_t)\right]\\
\end{aligned}
\notag
$$

总体来看，On-Policy Distillation像是一种介于SFT和RL之间的方法。可以看到，使用Reverse KL的OPD相当于在RL的策略梯度里把reward $r(y)$替换成了学生模型和教师模型所预测的next token概率的对数比$\log\dfrac{\pi_{\theta}(y_t\mid s_t)}{\pi_T(y_t\mid s_t)}$。这个signal来自于一个外部的教师模型，因此这一方法和SFT一样需要一个“外部分布”的引导。OPD和SFT不同之处在于，用来提升自我的数据是由模型自己采样获得的，这就是On-Policy的名字的由来。由于是自己采样上下文，模型会在自己生成出各种错误情况时从教师模型身上学习到如何修正。相比于单纯学习一个外部分布来说，那个外部分布可能从来没有出现这些错误情况。用一个学车的比喻会更清楚：SFT像是在观看教师开车的视频，这些视频里车可能一直开得很平稳；而OPD像是自己在开车，教师负责坐在副驾驶，当出现各种问题时提醒你如何处理，并且提醒你换挡、提示你更优的录像；而RL像是独自一人开车，从一次次撞栏杆和翻车中吸取教训，只在真的抵达终点时获得奖励。由此可见，OPD在模型学习过程中提供了“密度更高”的学习信号。

还有一个On-Policy Distillation的变种，教师模型用和学生模型完全相同的模型，但是对于给定的上下文它额外获得一个“答案”的signal。这种做法称为On-Policy Self Distillation(OPSD)。和RL相比，RL只会在整段话说完时给一个signal，这个signal稀疏但是更可靠；OPSD会给逐token的signal，这个signal密集但是更有偏差。两者是"密度 vs 偏差"这个trade-off的两端。

> 我们在SFT一节中已经知道SFT是求“老师在前，学生在后”的KL。(https://arxiv.org/abs/2510.18874)的工作告诉我们RL像是“学生在前，目标在后”的KL（为什么？还没看）。这是一个很有用的直观。观察KL-divergence定义的表达式$\text{KL}(p\| q)=\sum\limits_{x}p(x)\log \dfrac{p(x)}{q(x)}\notag$。注意到，要让KL最小化，分布$p,q$之间会满足这样一个定性的关系：在$p(x)$不为0的点，$q(x)$不能几乎为0，因为这会导致$\log \dfrac{p(x)}{q(x)}\to +\infty$。而$p(x)$几乎为0的地方，加和的整一项都为0，对$q(x)$的大小没有要求。所以，要让$\text{KL}(p\| q)$最小化，$p$的分布有质量的地方，$q$一定也要有不可忽视的质量。
>
> 于是，SFT会要求学生模型必须要有教师模型分布的所有特征。但能不能反过来说，RL意味着学生不会的东西目标也难以学会？但从这个逻辑上似乎是推不出来的。

Intuition【待整理】：SFT 把扰动撒遍整个网络，RL 只在一个小子网络里精准地改。传统蒸馏在老师的轨迹上训，学生在自己常去的那些状态上得不到监督；OPD 里老师是在学生自己的前缀上打分，监督正好落在学生需要的地方。监督挂在什么上面。SFT 罚的是"没有给出这一条特定序列"，哪怕模型写了另一条同样正确的；RL 的监督挂在任务成败上，任何一条能完成任务的序列都行。前者是模仿，后者不是。泛化差别的一半来自这里：模仿学到的是"这个数据集里的人怎么写"，包括他们的局部习惯；RL 学到的是"什么算完成任务"。模仿学习里学生只见过老师到过的状态，推理时自回归一步走偏就进入老师从没去过的状态，错误复合。on-policy 数据聚合让学生在自己会到的状态上训，消除了这个不匹配。现在的（开源）流水线是预训练 → SFT → RL → OPD。SFT 在预训练之后不可省，用来教格式和基本的指令跟随，没有它 RL 跑不起来（冷启动）。新的变化是最后一步：GLM-5 和 DeepSeek-V4 都用 OPD 把多个领域专家合并成最终模型，最终模型本身不经过 RL。专家各自怎么训，就成了一个问题。数学和代码偏 RL，因为验证器奖励干净；创意写作和知识类偏自蒸馏或蒸馏，因为那些领域的奖励要靠 LLM 评判，本身是有偏的代理，RL 用力优化它会跑偏。这和前面 OPSD 那段的 bias 论证是同一条线：奖励有偏时蒸馏更稳。每种后训练方法都可以看成"在离先验的 KL 距离的预算下最大化能力"，不同方法只是在能力和 KL 位移之间取了不同的权衡；他猜测存在一个比 RL 算力更省、但能保持同一条"能力 vs KL 位移"帕累托前沿的算法。不管那个算法是什么，它必须建立在 on-policy 数据上。RL 不是一个特别的算法，显式 KL 惩罚也不是主角；让你在不烧掉 KL 预算的前提下提升能力的，是 on-policy 训练。证据就是 OPD 和 RL 最后落在同一个地方：两个算法的信号完全不同（一个是序列级奖励，一个是逐 token 的老师 logits），共同点只有样本来源，结果却一致，所以样本来源是承重的那根梁。于是问题的形状是清楚的：蒸馏的密度 + RL 的无偏 + 两者共有的 on-policy。只不过我们不知道具体是什么。







